"use client";

/* eslint-disable @next/next/no-img-element -- local media are already optimized for static deployment */

import { useEffect, useState, type MouseEvent } from "react";
import { ArchitectureGallery, ConstructionPhotos, FrameIcon, GalleryDialog, VelaMedia, type GalleryState, type OpenGallery } from "./VelaGallery";
import { track } from "./vela-events";
import { total as kelosiTotal } from "./kelosi-price";
import { Technology, constructionHighlights } from "./BuildJournal";
import VelaAward from "./VelaAward";
import VelaPlan from "./VelaPlan";
import VelaBuilder, { type SavedQuote } from "./VelaBuilder";
import VelaFinance from "./VelaFinance";
import VelaLead, { type Land } from "./VelaLead";
import { LegalFooter } from "./vela-legal";
import { operator } from "./vela-legal-data";
import type { LeadKind } from "./vela-leads";
import { catalog, estimate, money, pricedPackages, selectionFor, type Estimate, type MortgageResult } from "./vela-calculations";

export type LandingScenario = "base" | "own-land" | "mortgage" | "land-home";
const variants: Record<LandingScenario, { headline: string; link: string; label: string }> = {
  base: { headline: catalog.headline, link: "#finance", label: "Рассчитать стоимость" },
  "own-land": { headline: "Дом на вашем участке", link: "#finance", label: "Рассчитать стоимость" },
  mortgage: { headline: "Дом с расчётом ипотеки", link: "#mortgage", label: "Рассчитать ипотеку" },
  "land-home": { headline: "Участок и свой дом", link: "#finance", label: "Рассчитать строительство" },
};
const nav = [["architecture", "Галерея"], ["plan", "Планировка"], ["finance", "Стоимость"], ["mortgage", "Ипотека"], ["technology", "Технология"], ["construction", "Как строим"]] as const;
const calculatorModes = [
  { id: "construction", anchor: "finance", panel: "construction-calculator", label: "Стоимость дома" },
  { id: "mortgage", anchor: "mortgage", panel: "mortgage", label: "Платёж по ипотеке" },
  { id: "expenses", anchor: "expenses", panel: "expenses", label: "Содержание дома" },
] as const;
type CalculatorMode = typeof calculatorModes[number]["id"];
const facts = [["115", "Площадь застройки", "м²"], ["81,7", "Площадь помещений", "м²"], ["22,2", "Площадь террасы", "м²"], ["3", "Спальни", ""]] as const;
const stages = [
  ["Заявка", "Уточняем, какой результат вы хотите получить."], ["Участок", "Смотрим подъезд, рельеф и коммуникации."],
  ["Смета", "Согласуем состав работ и стоимость."], ["Договор и оплата", "Фиксируем комплектацию, этапы и порядок платежей."],
  ["Производство", "Готовим домокомплект к отгрузке."], ["Доставка", "Согласуем дату, подъезд и разгрузку."],
  ["Монтаж", "Собираем домокомплект на подготовленном основании."], ["Дополнительные работы", "Выполняем работы по согласованной комплектации."],
  ["Приёмка", "Проверяем выполненные работы и подписываем документы."],
] as const;
const faq = [
  ["Что такое домокомплект?", "Основа комплекта — СИП-панели для дома ВЕЛА. Состав поставки, пиломатериалы, крепёж и документацию сверяем по спецификации. Доставку и работы считаем отдельно."],
  ["Что входит в стартовую цену?", "По стартовой цене рассчитывается домокомплект. Фундамент, монтаж, кровля, окна, фасад, доставка и другие работы можно добавить при расчёте."],
  ["Почему фундамент считают отдельно?", "Тип и объём основания зависят от грунта, рельефа участка и проекта. Стартовый ориентир доступен в калькуляторе."],
  ["Сколько стоит монтаж?", "Монтаж домокомплекта считается отдельно. Его стартовую цену можно добавить в калькуляторе, а точный состав сверить в смете."],
  ["Можно ли изменить планировку?", "ВЕЛА представлен в утверждённой планировке. Возможность изменения проёмов или перегородок можно обсудить с проектировщиком до договора."],
  ["Как рассчитывается инженерия?", "В калькуляторе указаны цены инженерных систем для стандартного объёма ВЕЛА. Оборудование и условия участка уточняем до договора."],
  ["Что входит в стоимость отделки?", "Предчистовая и чистовая отделка выделены отдельными позициями с описанием состава. Нестандартные материалы и изменения проекта согласуем отдельно."],
  ["Можно ли строить на моём участке?", "Да, если условия участка допускают строительство. До сметы проверяем подъезд, рельеф, коммуникации и применимые ограничения."],
  ["Какие гарантии действуют?", "Гарантийные условия и порядок обращения указываются в договоре с учётом выбранного комплекта и состава работ."],
  ["Как устроена оплата?", "Суммы, этапы и условия платежей указываются в договоре после согласования сметы и способа финансирования."],
  ["Можно ли использовать ипотеку?", "Возможность финансирования зависит от банка, участка, договора и условий заёмщика. Для оценки платежа укажите свою ставку в калькуляторе."],
  ["Что нужно для точной сметы?", "Район или адрес участка, сведения о подъезде и коммуникациях, нужные работы и пожелания по материалам."],
] as const;

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg viewBox="0 0 24 24" className="vl-arrow" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{diagonal ? <path d="M5 19 19 5M9 5h10v10" /> : <path d="M3 12h16m-6-6 6 6-6 6" />}</svg>;
}

export default function VelaLanding({ scenario = "base" }: { scenario?: LandingScenario }) {
  const variant = variants[scenario];
  const [lead, setLead] = useState<LeadKind | null>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const [stored, setStored] = useState<Estimate | null>(null);
  const [land, setLand] = useState<Land>(scenario === "own-land" ? "own" : scenario === "land-home" ? "search" : "undecided");
  const [mortgageScenario, setMortgageScenario] = useState<MortgageResult | null>(null);
  const [catalogNotice, setCatalogNotice] = useState("");
  const [gallery, setGallery] = useState<GalleryState>(null);
  const [menu, setMenu] = useState(false);
  const [calcMode, setCalcMode] = useState<CalculatorMode>(scenario === "mortgage" ? "mortgage" : "construction");

  useEffect(() => {
    const followHash = () => {
      const hash = window.location.hash.slice(1);
      const mode = calculatorModes.find(item => item.anchor === hash);
      if (mode || ["kit", "calculator-home", "construction-calculator"].includes(hash)) {
        setCalcMode(mode?.id ?? "construction");
        requestAnimationFrame(() => document.getElementById("finance")?.scrollIntoView());
      }
    };
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, []);

  function navigateSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.currentTarget.hash;
    const mode = calculatorModes.find(item => "#" + item.anchor === hash);
    const section = document.getElementById(mode ? "finance" : hash.slice(1));
    if (!section) return;

    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    if (mode) setCalcMode(mode.id);
    setMenu(false);
    requestAnimationFrame(() => {
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function selectCalculator(mode: CalculatorMode, focusPanel = false) {
    setCalcMode(mode);
    const target = calculatorModes.find(item => item.id === mode)!;
    window.history.replaceState(null, "", "#" + target.anchor);
    if (focusPanel) {
      requestAnimationFrame(() => {
        document.getElementById("finance")?.scrollIntoView({ behavior: "instant" });
        document.getElementById(`vela-mode-${mode}`)?.focus({ preventScroll: true });
      });
    }
  }

  const cover = catalog.views.find(item => item.src === catalog.heroImage) ?? {
    src: catalog.heroImage, alt: catalog.heroAlt, caption: catalog.heroCaption, width: 940, height: 555,
  };
  const openGallery: OpenGallery = (items, index, trigger, options) => { track("gallery_open", { index }); setGallery({ items, index, trigger, ...options }); };
  const quote = stored ?? estimate(selection);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search);
      const ids = params.get("vela");
      if (ids === null) return;
      const version = params.get("cv");
      if (version && version !== catalog.version) setCatalogNotice("По ссылке открыты выбранные работы. Расчёт показан по текущим ценам.");
      setSelection(selectionFor(ids.split(",")));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function changeSelection(value: string[]) {
    setSelection(value);
    setStored(null);
  }

  function restore(value: SavedQuote) {
    setSelection(selectionFor(value.selection));
    setStored(value.quote);
  }

  const journal = selection.length ? "/objects/?" + new URLSearchParams({vela:selection.join(","), cv:quote.version}) : "/objects/";
  const [example, setExample] = useState("");
  async function examplePdf() {
    setExample("Готовим PDF…");
    try {
      const { downloadQuote } = await import("./vela-quote-pdf");
      await downloadQuote(estimate(pricedPackages[2].ids));
      track("quote_example_pdf", { variant: "facade" });
      setExample("");
    } catch { setExample("Не удалось скачать пример. Попробуйте ещё раз."); }
  }

  const [leadContext, setLeadContext] = useState("");

  function openLead(kind: LeadKind, context = "") {
    setLeadContext(context);
    if (kind !== "mortgage" && kind !== "estimate") setMortgageScenario(null);
    track("lead_open", { kind, scenario });
    setLead(kind);
  }

  return <div className="vl-page" data-release="vela-journal-20261214" onClick={event => {
    if (event.target instanceof Element && event.target.closest("a[href^='tel:'], a[href^='mailto:']")) track("contact_click");
  }}>
    <a href="#main" className="vl-skip">К содержанию</a>
    <header className="vl-header" id="top" onKeyDown={event => { if (event.key === "Escape" && menu) { setMenu(false); event.currentTarget.querySelector<HTMLButtonElement>(".vl-menu-button")?.focus(); } }}>
      <div className="vl-wrap vl-header-inner">
        <a className="vl-brand" href="#top" aria-label="ИКИОМА, в начало страницы"><img src="/brand/ikioma-symbol.svg" alt="" width="29" height="31" /><span>ИКИОМА</span></a>
        <nav className="vl-nav" aria-label="Навигация по проекту">{nav.map(([id, label]) => <a href={"#" + id} key={id} onClick={navigateSection}>{label}</a>)}<a href={journal}>Объекты</a></nav>
        <button type="button" className="vl-header-cta" onClick={() => openLead("consultation")}>Обсудить проект <Arrow diagonal /></button>
        <button type="button" className="vl-menu-button" aria-expanded={menu} aria-controls="vl-mobile-nav" onClick={() => setMenu(open => !open)}>{menu ? "Закрыть" : "Меню"}</button>
      </div>
      <nav className="vl-mobile-nav" id="vl-mobile-nav" aria-label="Навигация по проекту" hidden={!menu}>{[...nav, ["contacts", "Контакты"]].map(([id,label]) => <a href={"#" + id} key={id} onClick={navigateSection}>{label}<Arrow /></a>)}<a href={journal}>Объекты<Arrow /></a></nav>
    </header>
    <main id="main" tabIndex={-1}>
      <section className="vl-hero" aria-labelledby="vela-title" data-section="hero">
        <div className="vl-wrap">
          <div className="vl-hero-grid">
            <div className="vl-hero-copy">
              <h1 id="vela-title">ВЕЛА</h1>
              <p className="vl-hero-headline">{scenario === "base" ? "Одноэтажный СИП-дом для семьи" : variant.headline}</p>

              <div className="vl-hero-price"><strong><span className="vl-hero-price-prefix">от</span>{" "}{money(catalog.base.price)}</strong><small>Стоимость домокомплекта. Строительные работы — отдельно.</small></div><p className="vl-hero-intro">81,7 м² помещений · 3 спальни · терраса 22,2 м²</p><p className="vl-hero-region">Строим в Санкт-Петербурге и Ленинградской области</p>
              <div className="vl-actions"><a href={variant.link} className="vl-btn vl-btn-primary" onClick={navigateSection}>{variant.label}<Arrow /></a><a href="#plan" className="vl-btn vl-btn-outline" onClick={navigateSection}>Смотреть планировку</a></div>
              <a className="vj-hero-link" href={journal+"#kelosi"} onClick={()=>track("journal_open",{from:"hero"})}>Дом в Келози под ключ · {money(kelosiTotal)} <Arrow diagonal/></a>
            </div>
            <figure className="vl-cover">
              <a href="#architecture" aria-label="Смотреть галерею ВЕЛА">
                <VelaMedia view={cover} sizes="(max-width: 700px) 100vw, (max-width: 1440px) 62vw, 850px" priority />
                <span className="vl-enlarge" aria-hidden="true"><FrameIcon /></span>
              </a>
              <figcaption>{catalog.heroCaption}</figcaption>
            </figure>
          </div>
          <dl className="vl-facts">{facts.map(([value, label, unit]) => <div key={label}><dt>{label}</dt><dd>{value} {unit && <small>{unit}</small>}</dd></div>)}</dl>
        </div>
      </section>

      <ArchitectureGallery items={catalog.views.filter(item => item.src !== catalog.heroImage)} open={openGallery} />
      <VelaAward />
      <span id="house" />
      <VelaPlan />

      <section id="finance" tabIndex={-1} className="vl-calculator" aria-labelledby="vl-calculator-title">
        <div className="vl-wrap vl-section">
          <div className="vl-calculator-intro">
            <h2 id="vl-calculator-title">Сколько стоит ВЕЛА</h2>
            <p>Выберите, что поручить нам. Можно сохранить смету, отправить её семье и рассчитать платёж.</p>
          </div>
          <div className="vl-calc-shell">
            <div className="vl-calc-tabs" role="group" aria-label="Тип расчёта">
              {calculatorModes.map(({ id, panel, label }) => (
                <button key={id} id={`vela-mode-${id}`} type="button" aria-controls={panel} aria-pressed={calcMode === id} onClick={() => selectCalculator(id)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="vl-calc-body">
              {catalogNotice && <p className="vl-notice" role="status">{catalogNotice}</p>}
              <div hidden={calcMode !== "construction"}>
                <span id="kit" />
                <VelaBuilder selection={selection} setSelection={changeSelection} quote={quote} restore={restore}
                  onLead={() => { setMortgageScenario(null); openLead("estimate"); }}
                  onFinance={() => selectCalculator("mortgage", true)} track={track} />
              </div>
              <VelaFinance mode={calcMode} quote={quote} onLead={openLead} onMortgage={setMortgageScenario} track={track} />
            </div>
          </div>
        </div>
      </section>
      <ConstructionPhotos items={constructionHighlights} open={openGallery} action={<>
        <a className="kc-price" href={journal+"#kelosi-estimate"}><strong>{money(kelosiTotal)}</strong><small>Келози под ключ · с террасой, без земли</small></a>
        <div className="vj-actions">
        <a className="vl-text-button" href={journal+"#kelosi"} onClick={()=>track("journal_open",{from:"construction"})}>Дом и смета <Arrow/></a>
        <a className="vl-text-button" href={journal+"#compare"}>Сравнить фото <Arrow/></a>
        <button type="button" className="vl-text-button" onClick={() => openLead("visit","Интересует просмотр в Келози.")}>Запросить просмотр <Arrow diagonal /></button>
        <a className="vl-text-button" href="#process" onClick={navigateSection}>Этапы и сроки ↓</a></div></>} />
      <Technology open={openGallery} ask={msg => openLead("consultation", msg)} />
      <section className="vl-wrap vl-section" id="process" tabIndex={-1} aria-labelledby="vl-process-title">
        <div className="vl-section-heading"><div><p className="vl-kicker">От заявки до приёмки</p><h2 id="vl-process-title">Как проходит <em>строительство</em></h2></div><p>Ориентир для сборки коробки на готовом фундаменте — от трёх недель. От договора до ключей — ориентировочно 3–4 месяца. Точные сроки зависят от участка и состава работ.</p></div>
        <ol className="vl-timeline">{stages.map(([title,copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ol>
        <div className="vl-trust"><div><h3>Гарантии и документы</h3><p>{catalog.warranty ?? "Для домокомплекта и монтажных работ условия могут различаться. До подписания договора сверим срок, начало действия гарантии, исключения и порядок обращения по каждому виду работ."}</p>{catalog.promotion && <p>{catalog.promotion}</p>}</div><div><h3>Регистрация дома</h3><p>До начала работ согласуем, какие документы подготовим и в чём сможем помочь с оформлением.</p></div></div>
        <div className="vj-actions">
          <button type="button" className="vl-text-button" onClick={()=>openLead("consultation","Пришлите, пожалуйста, образец договора, спецификацию и условия гарантии по домокомплекту и работам.")}>Запросить образец договора и гарантии <Arrow/></button>
          <button type="button" className="vl-text-button" onClick={examplePdf} disabled={example==="Готовим PDF…"}>Скачать пример сметы с окнами и фасадом · PDF ↓</button>
          {example && <span role="status">{example}</span>}
          <a className="vl-text-button" href="#finance" onClick={navigateSection}>Составить смету <Arrow/></a>
        </div>
      </section>
      <section className="vl-faq-band" id="faq" aria-labelledby="vl-faq-title">
        <div className="vl-wrap vl-section vl-faq" id="questions">
          <div><p className="vl-kicker">Перед решением</p><h2 id="vl-faq-title">Ответы <em>на вопросы</em></h2></div>
          <div>{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </div>
      </section>
      <section className="vl-contact-band" id="contacts" tabIndex={-1} aria-labelledby="vl-contact-title">
        <div className="vl-wrap vl-contact-inner">
          <div><p className="vl-kicker">Обсудить ВЕЛА</p><h2 id="vl-contact-title">Рассчитаем дом <em>для вашего участка</em></h2><p>Расскажите, где планируете строить и какие работы нужны. Подготовим смету по выбранной комплектации.</p></div>
          <div><button type="button" className="vl-btn vl-btn-primary" onClick={() => { setMortgageScenario(null); openLead("estimate"); }}>Получить расчёт для моего участка <Arrow diagonal /></button><a className="vl-contact-phone" href={"tel:" + operator.phoneHref}>{operator.phone}</a></div>
        </div>
      </section>
    </main>
    <footer className="vl-footer"><div className="vl-wrap"><LegalFooter /><div className="vl-footer-tail"><a href="#top" className="vl-brand"><img src="/brand/ikioma-symbol.svg" alt="" width="23" height="24" /><span>ИКИОМА</span></a><span>Санкт-Петербург и Ленинградская область</span><a href="/contacts/">Контакты</a><a href="/calculation-terms/">Условия расчёта</a></div></div></footer>
    <GalleryDialog gallery={gallery} setGallery={setGallery} />
    <VelaLead projectName={lead==="visit"?"Келози":"ВЕЛА"} context={leadContext} kind={lead} close={() => setLead(null)} selection={selection} quote={quote} land={land} setLand={setLand} mortgage={mortgageScenario} track={track} />
  </div>;
}
