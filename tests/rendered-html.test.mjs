import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

const root = new URL("../timeweb-dist/", import.meta.url);
const load = path => readFile(new URL(path, root), "utf8");
const html = await load("vela-original.html");
const compact = value => value.replace(/<!-- -->/g, "").replace(/[\u00a0\u202f]/g, " ");
const plain = compact(html);
const assets = await readdir(new URL("assets/", root));
const catalog = JSON.parse(await load("vela/catalog.json"));

test("renders the single verified project with a price for its house kit", () => {
  assert.match(html, /<html lang="ru">/);
  assert.match(plain, /<title>Домокомплект ВЕЛА от 1 725 000 ₽ \| ИКИОМА<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/ikioma\.ru\/?"/);
  assert.match(html, /data-release="vela-journal-20261214"/);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
  for (const phrase of ["ВЕЛА", "115", "81,7", "22,2", "Спальни", "Ленинградская область"]) assert.ok(plain.includes(phrase), phrase);
  assert.doesNotMatch(plain, /5,2 млн|6,3 млн|7,2 млн|86,2 м²|23,1 м²|6 000 000|8 000 000|10 000 000|ипотека 6%/i);
});

test("all page anchors and local assets resolve", async () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const match of html.matchAll(/\bhref="#([^"]+)"/g)) assert.ok(ids.has(match[1]), "Missing anchor " + match[1]);
  for (const id of ["house", "plan", "finance", "calculator-home", "mortgage", "expenses", "process", "architecture", "construction", "questions", "faq", "contacts"]) assert.ok(ids.has(id));
  for (const match of html.matchAll(/(?:src|href)="(\/(?:assets|images|brand|vela)\/[^"?#]+)"/g)) await access(new URL("." + match[1], root));
  for (const view of catalog.views) {
    await access(new URL("." + view.src, root));
    for (const variant of [view.small, view.display, view.thumb]) if (variant) await access(new URL("." + variant, root));
  }
  for (const photo of catalog.photos) {
    await access(new URL("." + photo.src, root));
    if (photo.small) await access(new URL("." + photo.small, root));
  }
  assert.match(plain, /Визуализация ВЕЛА/);
  assert.ok(catalog.views.some(view => view.src === catalog.heroImage));
  assert.match(plain, /Фотографии объекта ИКИОМА на разных этапах/);
  for (const file of ["404.html", "robots.txt", "sitemap.xml", "favicon.ico", "favicon-32.png", "apple-touch-icon.png", "site.webmanifest", "vela/plan.pdf", "vela/og.jpg"]) await access(new URL(file, root));
});

test("shows the latest approved family scenes, a clear plan and household expense choices", async () => {
  const architecture = plain.match(/<section[^>]*id="architecture"[\s\S]*?<\/section>/)?.[0];
  assert.ok(architecture);
  assert.match(architecture, /src="\/vela\/vela-kitchen-living-interior-display\.webp"/);
  const captions = ["Кухня-гостиная", "Завтрак", "Мультфильм", "Рисование", "Терраса", "Тёмная спальня", "Светлая спальня", "Санузел"];
  assert.equal((architecture.match(/class="vl-view-tab"/g) || []).length, captions.length);
  for (const label of captions) assert.ok(architecture.includes(label), label);
  assert.doesNotMatch(architecture, /graphite-facade|painted-rear|entry-timber/);
  assert.doesNotMatch(plain, /Пример сметы по объекту ИКИОМА|4 782 107/);
  assert.match(plain, /aria-label="Вариант планировки"/);
  assert.match(plain, /aria-pressed="true">Без мебели/);
  assert.match(plain, /aria-pressed="false">С мебелью/);
  await access(new URL("vela/plan-furnished.webp", root));
  assert.match(plain, /href="\/vela\/plan\.pdf"/);
  const expenses = plain.match(/<section[^>]*id="expenses"[\s\S]*?<\/section>/)?.[0];
  assert.ok(expenses);
  assert.match(expenses, /id="vl-residents"/);
  assert.match(expenses, /id="vl-residence"/);
  assert.doesNotMatch(plain, /class="vl-finance-summary"/);
  assert.match(plain, /id="vl-rate"[^>]*value="6"/);
  const construction = plain.match(/<section[^>]*id="construction"[\s\S]*?<\/section>/)?.[0];
  assert.ok(construction);
  assert.equal((construction.match(/class="vl-image-trigger"/g) || []).length, 6);
});

test("preserves advertising routes and legal links", async () => {
  for (const [path, title] of [["na-svoem-uchastke", "Дом на вашем участке"], ["semejnaya-ipoteka", "Дом с расчётом ипотеки"], ["zemlya-i-dom", "Участок и свой дом"]]) {
    const variant = await load(path + "/index.html");
    assert.ok(compact(variant).includes(title));
    assert.match(variant, /robots" content="noindex, follow"/);
  }
  for (const path of ["privacy", "consent", "requisites", "contacts", "calculation-terms"]) {
    assert.ok(html.includes('href="/' + path + '/"'));
    assert.match(await load(path + "/index.html"), /7838103085|ИКИОМА/);
  }
  for (const file of ["m/vela/index.html", "m/vela/preview.html"]) assert.match(await load(file), /location\.search\s*\+\s*location\.hash/);
});

test("structured data and calculator are drawn from the same current catalog", () => {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const product = JSON.parse(match[1])["@graph"].find(item => item["@type"] === "Product");
  assert.equal(product.name, "Домокомплект ВЕЛА");
  assert.equal(product.additionalProperty.find(item => item.name.startsWith("Стартовая цена")).value, catalog.base.price);
  assert.equal(product.offers, undefined);
  assert.equal(product.aggregateRating, undefined);
  const rows = catalog.groups.flatMap(group => group.services);
  assert.deepEqual(rows.filter(row => row.price !== null).map(row => row.price), [228000, 450000, 490000, 528000, 538000]);
  assert.equal(catalog.base.price + rows.reduce((sum, row) => sum + (row.price ?? 0), 0), 3959000);
  assert.ok(rows.some(row => row.id === "well" && row.price === null));
});

test("marketing and the v2 receipt are wired to the existing lead receiver", async () => {
  const js = (await Promise.all(assets.filter(name => name.endsWith(".js")).map(name => load("assets/" + name)))).join("\n");
  for (const name of ["ikioma:goal", "lead_success", "service_select", "quote_pdf", "mortgage_calculator_open", "contact_click", "catalog_changed"]) assert.ok(js.includes(name), name);
  assert.match(js, /https:\/\/os\.ikioma\.ru\/api\/public\/leads/);
});

test("loads Yandex Metrika 114376193 near the start of every exported page", async () => {
  const pages = ["vela-original.html", "objects/index.html", "404.html", ...["na-svoem-uchastke", "semejnaya-ipoteka", "zemlya-i-dom", "privacy", "consent", "requisites", "contacts", "calculation-terms"].map(route => route + "/index.html")];
  for (const page of pages) {
    const document = await load(page);
    assert.equal((document.match(/id="yandex-metrika"/g) || []).length, 1, page);
    assert.ok(document.indexOf('id="yandex-metrika"') < document.indexOf("<main"), page);
    assert.ok(document.includes("https://mc.yandex.ru/metrika/tag.js?id=114376193"), page);
    assert.ok(document.includes("https://mc.yandex.ru/watch/114376193"), page);
    for (const option of ["ssr:true", "webvisor:true", "clickmap:true", 'ecommerce:"dataLayer"', "accurateTrackBounce:true", "trackLinks:true"]) assert.ok(document.includes(option), page + " " + option);
  }
});

test("commercial options, documentation and construction diary survive export", async () => {
  const page = await load("objects/index.html");
  assert.match(page, /<h1>Наши объекты<\/h1>/);
  assert.match(page, /rel="canonical" href="https:\/\/ikioma.ru\/objects\//);
  assert.ok((await load("sitemap.xml")).includes("https://ikioma.ru/objects/"));
  assert.match(plain, /href="\/objects\/#kelosi"/);
  assert.match(page, /id="kelosi"/);
  assert.equal((page.match(/class="vj-story"/g) || []).length, 1);
  assert.ok(plain.includes("Скачать пример сметы"));
  for (const day of [9,14,16,22,26,30]) assert.ok(page.includes(day + " сентября"));
  for (const day of [2,25,26]) assert.ok(page.includes(day + " октября"));
  const diary = page.match(/<article class="vj-story"[\s\S]*?<\/article>/)?.[0] ?? "";
  const photos = [...diary.matchAll(/<img [^>]*?src="(\/(?:journal|vela\/kelosi-)[^"]+\.webp)"/g)].map(m=>m[1]);
  assert.ok(page.includes("8 ноября") && page.includes("4 декабря") && page.includes("8 декабря"));
  assert.ok(plain.includes('/journal/november.webp'));
  const ordered = ["water","winter","steps","lighting","room-base","bath","room-floor","hall-doors"];
  const start = photos.indexOf("/journal/water.webp",1);
  assert.deepEqual(photos.slice(start,start+ordered.length), ordered.map(key=>"/journal/"+key+".webp"));
  assert.ok(photos.length >= 28);
  assert.equal(photos[0], "/journal/base.webp");
  for (const id of ["kelosi-estimate","compare","kelosi-diary"]) assert.ok(page.includes('id="'+id+'"'));
  assert.ok(page.includes('type="range"') && page.includes('/journal/winter.webp'));
  for (const day of [9,10,12]) assert.ok(page.includes(day + " декабря"));
  assert.ok(!photos.some(src=>src.includes("bedroom-progress")||src.includes("living-progress")));
  for (const photo of new Set(photos)) await access(new URL("." + photo,root));
  assert.equal(photos.length - 1, new Set(photos).size, "only the selected image should repeat in the filmstrip");
  for(const name of ["base","floor","walls","gable","panel","inside","terrace-base","roof","timber","windows","glazing","november","living","hall","utilities","water"]) await access(new URL("journal/"+name+".webp",root));
  for (const price of ["1 725 000", "2 403 000", "2 893 000", "3 959 000"]) assert.ok(plain.includes(price + " ₽"));
  for (const id of ["technology", "construction", "process"]) assert.ok(plain.includes('href="#' + id + '"'));
  assert.ok(catalog.specification.length > 0);
  const code = (await Promise.all(assets.filter(n=>n.endsWith(".js")).map(n=>load("assets/"+n)))).join("");
  for (const event of ["quote_view", "quote_save", "package_select", "mortgage_input_change", "project_stage", "technology_view", "reachGoal"]) assert.ok(code.includes(event));
  assert.ok(!code.includes("__IKIOMA_YM_ID"));
});

test("Kelosi customer scope and total are distinct from the VELA catalog", async () => {
  const page = compact(await load("objects/index.html"));
  for (const part of ["8 040 000 ₽","6 432 000 ₽","1 608 000 ₽","67 000 ₽/м²","Скважина","септик","Душевая","Имитация вагонки","ламинат","/journal/kelosi.pdf"]) assert.ok(page.includes(part),part);
  assert.ok(plain.includes("8 040 000 ₽") && plain.includes("/objects/#kelosi-estimate"));
  assert.doesNotMatch(page,/себестоимость|накладные расходы|вклад сторон/i);
  await access(new URL("journal/kelosi.pdf",root));
});

test("public homepage preserves live application, tracking, structured data and recovery page", async()=>{
 const main=await load("index.html"),visits=await load("visit.js");
 for (const token of ["https://os.ikioma.ru/api/public/leads","window.IKI_LIVE=true","application/ld+json","name=\"phone\"","lead_success","/visit.js","/vela-original.html","https://os.ikioma.ru"]) assert.ok(main.includes(token),token);
 assert.doesNotMatch(main,/noindex,nofollow|Проверить заявку →|Тестовая версия\. Данные не отправлены/);
 for (const token of ["114376193","https://os.ikioma.ru/api/public/visit","ik-consent-1"]) assert.ok(visits.includes(token));
 for(const item of ["hero.webp","journal/kelosi.pdf","sip/panel.webp","consent.css","vela/plan.pdf"])await access(new URL(item,root))
});

