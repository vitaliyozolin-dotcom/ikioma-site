"use client";
/* eslint-disable @next/next/no-img-element -- static site and local webp */
import { useState, useEffect, useRef } from "react";
import { money, catalog, estimate, selectionFor } from "./vela-calculations";
import { GalleryDialog, VelaMedia, FrameIcon, type VelaView, type GalleryState, type OpenGallery } from "./VelaGallery";
import { LegalFooter } from "./vela-legal";
import VelaLead, { type Land } from "./VelaLead";
import { total } from "./kelosi-price";
import SipDetail, { SipSources } from "./SipDetail";
import KelosiCase from "./KelosiCase";
import { track } from "./vela-events";

function shot(id: string, label: string, caption: string, height = 934, width = 707): VelaView {
  return { src: "/journal/" + id + ".webp", width, height, label, caption, alt: caption };
}
const stages = [
  { date: "9 сентября", label: "Обвязка", title: "Опора для дома", text: "На сваях видна деревянная обвязка. По ней уже можно представить расположение дома на участке.",
    photos: [shot("base","9 сентября 2026","Деревянная обвязка по линиям свай")] },
  { date: "14 сентября", label: "Перекрытие", title: "Основание пола", text: "Над сваями собрали площадку для будущих комнат. На переднем плане остаётся открытой часть обвязки.",
    photos: [shot("floor","14 сентября 2026","Край перекрытия и открытая обвязка")] },
  { date: "16 сентября", label: "Стены", title: "Первые проёмы", text: "В наружных стенах уже видны оконные проёмы. Перед домом лежат панели, подготовленные к дальнейшей сборке.",
    photos: [shot("walls","16 сентября 2026","Монтаж наружных стен из СИП-панелей")] },
  { date: "22 сентября", label: "Перегородки", title: "Появляются комнаты", text: "Снаружи виден фронтон, внутри — деревянные стойки перегородок. С этого ракурса можно рассмотреть будущие проходы между комнатами.",
    photos: [shot("gable","22 сентября 2026","Общий вид наружных стен до монтажа крыши"),shot("inside","22 сентября 2026","Каркас перегородок и дверные проёмы"),shot("panel","22 сентября 2026","Срез СИП-панели на переднем плане")] },
];
type Chapter = { undated?: boolean; date: string; label: string; title: string; text: string; photos: VelaView[] };
type Project = { id: string; title: string; region: string; intro: string; cover: VelaView; chapters: Chapter[] };
const november = shot("november", "8 ноября 2026", "Дом с террасой и графитовым фасадом в Келози", 526);
const hall = shot("hall", "8 ноября 2026", "Из холла видны две комнаты и окна на участок");
const living = shot("living", "8 ноября 2026", "Вид из кухни-гостиной на крытую террасу", 526);
const winter = shot("winter", "9 декабря 2026", "Зимний фасад с крытой террасой и лестницей", 1536, 1152);
const bath = shot("bath", "9 декабря 2026", "Плитка на полу и стенах душевой зоны", 1536, 1152);
const doors = shot("hall-doors", "12 декабря 2026", "Холл после укладки пола и установки межкомнатных дверей");
const kelosi: Chapter[] = [
  { date: "26 сентября", label: "Лаги террасы", title: "Выход на террасу",
    text: "Перед широкими проёмами уложены лаги. Пока настила нет, хорошо видно, на что будут опираться доски террасы.",
    photos: [shot("terrace-base","26 сентября 2026","Лаги террасы перед проёмами в торцевой стене")] },
  { date: "30 сентября", label: "Кровля", title: "Дом под крышей",
    text: "На скате уже лежит кровельное покрытие. Вдоль боковой стены видны рейки, на которые ляжет облицовка фасада.",
    photos: [shot("roof","30 сентября 2026","Скат крыши и боковая стена перед облицовкой")] },
  { date: "2 октября", label: "Терраса", title: "Под общей крышей",
    text: "Шесть дней назад здесь были открытые лаги. Теперь на террасе есть настил, а крыша дома выходит за линию фасада и закрывает вход.",
    photos: [catalog.photos[0], catalog.photos[1]] },
  { date: "25 октября", label: "Окна и стены", title: "Снаружи и внутри",
    text: "На боковой стене видна графитовая облицовка, на задней — два окна. Внутри часть стен уже обшита светлым деревом.",
    photos: [catalog.photos[3], shot("windows","25 октября 2026","Два окна в деревянном обрамлении на боковом фасаде"), catalog.photos[2], shot("timber","25 октября 2026","Деревянная обшивка стен и проход в соседнюю комнату")] },
  { date: "26 октября", label: "Остекление", title: "Со стороны террасы",
    text: "В начале октября на террасу выходили два открытых проёма. Теперь в обоих стоит остекление до пола. Слева от них — входная дверь.",
    photos: [shot("glazing","26 октября 2026","Входная дверь и остекление со стороны террасы")] },
  { date: "8 ноября", label: "Дом и холл", title: "Из гостиной на террасу",
    text: "На первом фото видно, как крыша укрывает террасу по всей ширине дома. На втором — те же два проёма из кухни-гостиной. Последний кадр показывает, как из холла расходятся входы в комнаты.",
    photos: [november, living, hall] },
  { date: "4 декабря", label: "Участок", title: "Рядом с домом",
    text: "Вдоль боковой стены видны два смотровых люка. При планировке дорожек и посадок важно оставить к ним свободный доступ.",
    photos: [shot("utilities","4 декабря 2026","Два смотровых люка между домом и ограждением")] },
  { date: "8 декабря", label: "Вода", title: "Ввод воды в дом",
    text: "На фотографии видны бак, фильтр и манометр. Вокруг узла нужно оставить место для обслуживания и замены фильтра.",
    photos: [shot("water","8 декабря 2026","Оборудование водоснабжения внутри дома",526)] },
  { date: "9 декабря", label: "Фасад и отделка", title: "С террасы в дом",
    text: "На террасу ведут широкие ступени. Внутри — светлые деревянные стены и тёплая подсветка вдоль потолка. В душевой зоне плитка с рисунком дерева переходит с пола на стены.",
    photos: [winter, shot("steps","9 декабря 2026","Ступени и вход на террасу",1536,1152),
      shot("lighting","9 декабря 2026","Деревянная обшивка и подсветка по периметру потолка",1536,1152),
      shot("room-base","9 декабря 2026","Комната со скатным потолком до укладки напольного покрытия",1536,1152), bath] },
  { date: "10 декабря", label: "Пол в комнате", title: "Светлый пол",
    text: "В комнате со скатным потолком уложили светлое напольное покрытие. Ряды идут от окна к двери.",
    photos: [shot("room-floor","10 декабря 2026","Светлый пол и тёмный потолок в комнате с окном на участок")] },
  { date: "12 декабря", label: "Двери в холле", title: "Вид из холла",
    text: "В ноябре здесь были открытые проёмы. Теперь стены обшиты деревом, на полу светлое покрытие, в проёмах появились белые двери. На этом снимке проёмы ещё без наличников.",
    photos: [doors] },
  { undated: true, date: "Без даты", label: "Комнаты до отделки", title: "До чистовой отделки",
    text: "Из кухни-гостиной можно выйти на крытую террасу. На втором снимке — одна из спален с окном на участок.",
    photos: [catalog.photos[5],catalog.photos[4]].map(photo => ({...photo, label: "Келози · без даты"})) },
];
const projects: Project[] = [
  { id: "kelosi", title: "Келози", region: "Ленинградская область", intro: "Как менялся дом с сентября по декабрь 2026 года — от обвязки свай до отделки комнат и установки дверей.", cover: stages[0].photos[0], chapters: [...stages,...kelosi] },
];

export const constructionHighlights = [catalog.photos[1], november, hall, winter, bath, doors];

function photoKey(item: VelaView) {
  return item.src.split("/").pop()!.replace(/\.webp$/, "");
}

function ProjectStory({project, open, onVisit}: { project: Project; open: OpenGallery; onVisit: () => void }) {
  const [chapter, setChapter] = useState(() => Math.max(0, project.chapters.findIndex(s => s.photos.includes(project.cover))));
  const [index, setIndex] = useState(0);
  const step = project.chapters[chapter];
  const photos = project.chapters.filter(x => x.undated === step.undated).flatMap(x => x.photos);
  const viewer = useRef<HTMLDivElement>(null);
  const selected = step.photos[index];
  const position = photos.indexOf(selected);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = new URLSearchParams(location.search).get("photo");
    if (!key) return;
    const i = project.chapters.findIndex(c => c.photos.some(p => photoKey(p) === key));
    if (i < 0) return;
    const frame = requestAnimationFrame(() => {
      const node = viewer.current;
      setChapter(i);
      setIndex(project.chapters[i].photos.findIndex(p => photoKey(p) === key));
      requestAnimationFrame(() => { if(node?.isConnected) node.scrollIntoView({behavior:"instant",block:"start"}); });
    });
    return () => cancelAnimationFrame(frame);
  }, [project]);
  useEffect(() => {
    const bar = strip.current;
    const active = bar?.children[position] as HTMLElement | undefined;
    if (bar && active) bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
  }, [position, step.undated]);
  function select(i: number, j = 0) {
    const url = new URL(location.href);
    url.searchParams.set("photo", photoKey(project.chapters[i].photos[j]));
    url.hash = project.id+"-diary";
    history.replaceState(history.state, "", url);
    setChapter(i); setIndex(j);
    track("project_stage", { project: project.id, stage: i+1, photo: j+1 });
  }
  function showStage(i: number) {
    select(i);
    if (window.matchMedia("(max-width: 760px)").matches) {
      requestAnimationFrame(() => viewer.current?.scrollIntoView({block:"start"}));
    }
  }
  function showPhoto(k: number) {
    const target = photos[k];
    if (!target || target === selected) return;
    const i = project.chapters.findIndex(s => s.photos.includes(target));
    select(i, project.chapters[i].photos.indexOf(target));
  }
  return <article className="vj-story" id={project.id+"-diary"}>
    <div className="vj-copy">
      <p className="vl-kicker">{project.title} · {project.region}</p>
      <h2>Дневник стройки</h2><p>{project.intro}</p>
      <div className="vj-stages" role="group" aria-label={"Этапы · " + project.title}>
        {project.chapters.map((s,i) => <button key={s.date} className={s.undated ? "vj-overview" : undefined} type="button" aria-pressed={i===chapter} onClick={() => showStage(i)}><span>{s.date}</span>{s.label}</button>)}
      </div>
      <div aria-live="polite" className="vj-text"><h3>{step.title}</h3><p>{step.text}</p></div>
      <button type="button" onClick={onVisit} className="vl-btn vl-btn-primary">Договориться о просмотре <FrameIcon/></button>
    </div>
    <div ref={viewer} className="vj-viewer">
      <button className="vl-image-trigger vj-frame" data-wide={(selected.width ?? 0) > (selected.height ?? 0)} type="button" aria-label={"Увеличить фото · " + selected.caption} onClick={e => open(photos, position, e.currentTarget, {bounded:true, onCloseAt:showPhoto})}>
        <VelaMedia view={selected} sizes="(max-width: 760px) 100vw, 580px" priority={project===projects[0]} />
        <span className="vl-enlarge"><FrameIcon expand/></span>
      </button>
      <div className="vj-legend"><small aria-live="polite">{position+1} / {photos.length} · {selected.label ?? step.label}</small>
        <button type="button" aria-label="Назад по стройке" disabled={position===0} onClick={() => showPhoto(position-1)}>←</button>
        <button type="button" aria-label="Дальше по стройке" disabled={position===photos.length-1} onClick={() => showPhoto(position+1)}>→</button>
      </div>
      <p className="vj-caption" aria-live="polite">{selected.caption}</p>
      <div className="vj-jumps">
        {(position > 0 || step.undated) && <button type="button" onClick={()=>showStage(0)}>С начала стройки</button>}
        {(selected === hall || selected === doors) && <button type="button" onClick={()=>showPhoto(photos.indexOf(selected === hall ? doors : hall))}>
          {selected === hall ? "Холл 12 декабря →" : "← Холл 8 ноября"}
        </button>}
      </div>
      <div ref={strip} className="vj-strip">{photos.map((item, k) =>
        <button key={item.src} type="button" aria-pressed={k===position} aria-label={item.caption} onClick={() => showPhoto(k)}><VelaMedia view={item} sizes="96px"/></button>)}</div>
    </div>
  </article>;
}

export default function BuildJournal() {
  const [gallery, setGallery] = useState<GalleryState>(null);
  const [back, setBack] = useState("/");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ids = selectionFor(params.get("vela")?.split(","));
    if (!ids.length) return;
    const frame = requestAnimationFrame(() => setBack("/?" + new URLSearchParams({vela:ids.join(","),cv:params.get("cv") || catalog.version})));
    return () => cancelAnimationFrame(frame);
  }, []);
  const [visit, setVisit] = useState("");
  const [request, setRequest] = useState(false);
  const [land,setLand] = useState<Land>("undecided");
  function requestVisit() {
    setVisit("Келози");
    track("lead_open",{kind:"visit",project:"kelosi"});
  }
  return <div className="vl-page vj">
    <header className="vl-header"><div className="vl-wrap vj-header">
      <a href={back} className="vl-brand"><img src="/brand/ikioma-symbol.svg" alt="" width="29" height="31"/>ИКИОМА</a>
      <a href={back+"#finance"} className="vj-link">Рассчитать ВЕЛА <FrameIcon/></a>
    </div></header>
    <main className="vl-wrap">
      <div className="vj-top"><div><h1>Наши объекты</h1></div>
        {projects.length > 1 && <nav aria-label="Разделы дневника">{projects.map(p => <a key={p.id} href={"#"+p.id}>{p.title} ↓</a>)}</nav>}</div>
      <KelosiCase visit={requestVisit} request={()=>{setRequest(true);track("lead_open",{kind:"estimate",project:"kelosi"});}}/>
      {projects.map(p => <ProjectStory key={p.id} project={p} open={(items, index, trigger, options) => {
        setGallery({items,index,trigger,...options}); track("project_photo",{project:p.id,index});
      }} onVisit={() => {setVisit(p.title);track("lead_open",{kind:"visit",project:p.id});}}/>)}
    </main>
    <section className="vl-contact-band"><div className="vl-wrap vl-contact-inner"><h2>Планируете <em>свой дом?</em></h2>
      <div><a className="vl-btn vl-btn-primary" href={back+"#finance"}>Выбрать комплектацию <FrameIcon/></a><a href={back+"#plan"}>Планировка ВЕЛА →</a></div>
    </div></section>
    <footer className="vl-footer"><div className="vl-wrap"><LegalFooter/></div></footer>
    <GalleryDialog gallery={gallery} setGallery={setGallery}/>
    <VelaLead projectName="Келози" kind={request ? "estimate" : visit ? "visit" : null} context={request ? "Хочу рассчитать дом по примеру Келози под ключ на своём участке. Ориентир без земли — " + money(total) + "." : visit ? "Хочу договориться о просмотре дома в " + visit + "." : ""} close={() => {setVisit("");setRequest(false);}} selection={[]} quote={estimate([])} land={land} setLand={setLand} mortgage={null} track={track}/>
  </div>;
}

const technology = [
  ["Почему сборка идёт быстрее?", "На участок привозят детали с утеплителем внутри. При обычной сборке каркаса на месте бригада отдельно ставит стойки, крепит обшивку и укладывает утеплитель. В исследовании RSMeans на одном доме в США монтаж с СИП потребовал на 130 человеко-часов меньше расчётного варианта с каркасом. Это сравнение трудозатрат на объекте. Производство, доставка и отделка занимают своё время.", "График от заказа панелей до передачи ключей", stages[2].photos[0]],
  ["Чем отличается от газобетона?", "Газобетонную стену выкладывают ряд за рядом, с перевязкой блоков. В СИП-доме бригада за один приём ставит целую секцию стены с утеплителем. Это сокращает число операций на участке. Зато размеры окон и дверей важно согласовать до раскроя. Заводской каркас тоже может собираться быстро.", "Сроки и цена одинакового этапа с окнами, кровлей и утеплением", stages[3].photos[0]],
  ["Будет ли тепло у окна и в углах?", "В середине панели нет ряда стоек, которые прерывают утепление. У окна, в углах и у основания стены теплу легче найти путь наружу. Поэтому важны и утепление узла, и плотность шва. На готовом доме при достаточной разнице температур тепловизор помогает найти холодные зоны, а испытание давлением — утечки воздуха.", "Разрезы углов и оконных проёмов, расчёт стены с учётом стыков", catalog.photos[3]],
  ["Как в доме обновляется воздух?", "Если стыки герметичны, зимой у стены меньше сквозняков. Свежий воздух поступает через приток в спальнях и гостиной, а влажный уходит через вытяжку кухни и санузла. В комплектацию Келози входят приточная и вытяжная вентиляция. Для другого дома состав оборудования уточняют по проекту.", "Приток в спальни, путь воздуха при закрытых дверях и вытяжка", living],
  ["Насколько экологичны панели?", "Заводской раскрой позволяет заранее разложить детали на листах и сократить обрезки на участке. Хорошее утепление помогает снизить расход энергии на отопление. Для оценки качества воздуха нужны данные о конкретных плитах, клее и утеплителе. У древесных плит стоит проверить выделение формальдегида по протоколу испытаний.", "Марки материалов, протоколы испытаний и схема вентиляции", stages[3].photos[2]],
  ["От чего зависит срок службы?", "Для деревянных обшивок особенно важна защита от длительного намокания. Вода должна уходить от кровли и окон наружу. Если через неплотный стык зимой проходит тёплый влажный воздух, внутри может выпасть конденсат. Поэтому швы удобно осмотреть до отделки, а после заселения следить за водостоками и примыканиями.", "Как отводится вода у окон, крыши и цоколя, условия гарантии", november],
  ["Когда появились СИП-дома?", "В 1930-х годах лаборатория лесных продуктов США исследовала панели с несущими обшивками. В 1952 году архитектор Олден Доу применил панели со вспененной сердцевиной в жилом доме в Мидленде, штат Мичиган. Современные материалы изменились, а принцип совместной работы слоёв сохранился.", "Конструкция и материалы именно вашего дома", stages[3].photos[1]],
  ["Как выбирают фундамент?", "В Келози перекрытие опирается на деревянную обвязку свай. Нижний край стены соединяется с перекрытием. Здесь важно одновременно передать нагрузку на основание и закрыть шов от продувания. Для выбора фундамента учитывают грунт и рельеф участка.", "Основание и узел опирания перекрытия", stages[1].photos[0]],
  ["Что учесть у крыши и террасы?", "В Келози крыша укрывает вход и настил террасы от прямых осадков. Важно, куда уйдёт вода со ската и как защищён стык стены с кровлей. В расчёте ВЕЛА покрытие кровли, водосток и отделка террасы идут разными строками.", "Кровельное покрытие, примыкания и отвод воды", catalog.photos[1]],
] as const;
export function Technology({open, ask}: {open: OpenGallery; ask: (message:string)=>void}) {
  const [active,setActive] = useState(0);
  const [title, body, check, photo] = technology[active];
  return <section className="vj-tech" id="technology" tabIndex={-1}>
    <div className="vl-wrap vl-section">
      <p className="vl-kicker">Технология строительства · SIP</p>
      <h2>Как устроен СИП-дом</h2>
      <p className="sip-intro">СИП — это структурная изоляционная панель. На заводе в одну деталь собирают несущую часть стены и утеплитель. На участке остаётся соединить готовые секции по проекту.</p>
      <SipDetail/>
      <div className="sip-time">
        <p>Келози · фотографии со стройки</p>
        <div>{([[stages[0].photos[0],"Обвязка"],[stages[2].photos[0],"Наружные стены"],[kelosi[1].photos[0],"Кровля"]] as const).map(([item,label])=>{
          return <a key={item.src} href={"/objects/?photo="+photoKey(item)+"#kelosi-diary"}><VelaMedia view={item} sizes="30vw"/><strong>{item.label?.replace(" 2026","")}</strong>{label}</a>
        })}</div>
      </div>
      <h3 className="sip-sub">Что важно до начала стройки</h3>
      <div className="vj-tech-grid">
        <figure><button type="button" className="vl-image-trigger" aria-label={"Рассмотреть · " + photo.caption} onClick={e=>open(technology.map(x=>x[3]),active,e.currentTarget)}>
          <VelaMedia view={photo} sizes="(max-width: 760px) 100vw, 600px"/><span className="vl-enlarge"><FrameIcon expand/></span>
        </button><figcaption>{photo.caption}</figcaption></figure>
        <div>{technology.map(([label],i)=><div className="vj-part" key={label}>
          <button type="button" aria-expanded={i===active} onClick={event=>{const btn=event.currentTarget;setActive(i);if(matchMedia("(max-width:760px)").matches)requestAnimationFrame(()=>btn.scrollIntoView({block:"start"}));track("technology_view",{part:i+1});}}>{label}<span>{i===active?"−":"+"}</span></button>
          {active===i && <div><p>{body}</p><small>Что проверить в проекте</small><strong>{check}</strong></div>}
        </div>)}
        <button className="vl-text-button" type="button" onClick={()=>ask("Вопрос по технологии. " + title + " — " + check.toLowerCase() + ".")}>Задать вопрос по технологии <FrameIcon/></button></div>
      </div>
      <SipSources/>
    </div>
  </section>;
}
