"use client";
/* eslint-disable @next/next/no-img-element -- static site and local webp */
import { useState, useEffect, useRef } from "react";
import { catalog, estimate, selectionFor } from "./vela-calculations";
import { GalleryDialog, VelaMedia, FrameIcon, type VelaView, type GalleryState, type OpenGallery } from "./VelaGallery";
import { LegalFooter } from "./vela-legal";
import VelaLead, { type Land } from "./VelaLead";
import { track } from "./vela-events";

function shot(id: string, label: string, caption: string, height = 934): VelaView {
  return { src: "/journal/" + id + ".webp", width: 707, height, label, caption, alt: caption };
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
type Chapter = { date: string; label: string; title: string; text: string; photos: VelaView[] };
type Project = { id: string; title: string; region: string; intro: string; cover: VelaView; chapters: Chapter[] };
const november = shot("november", "8 ноября 2026", "Дом с террасой и графитовым фасадом в Келози", 526);
const hall = shot("hall", "8 ноября 2026", "Из холла видны две комнаты и окна на участок");
const living = shot("living", "8 ноября 2026", "Вид из кухни-гостиной на крытую террасу", 526);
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
  { date: "Обзор", label: "Комнаты", title: "До чистовой отделки",
    text: "Из кухни-гостиной можно выйти на крытую террасу. На втором снимке — одна из спален с окном на участок.",
    photos: [catalog.photos[5],catalog.photos[4]] },
];
const projects: Project[] = [
  { id: "kelosi", title: "Келози", region: "Ленинградская область", intro: "9 сентября на участке видна обвязка свай, 2 октября — дом с крытой террасой. Декабрьские кадры показывают, как устроен ввод воды.", cover: november, chapters: [...stages,...kelosi] },
];

export const constructionHighlights = [november, catalog.photos[0], catalog.photos[3], living, hall, catalog.photos[4]];

function photoKey(item: VelaView) {
  return item.src.split("/").pop()!.replace(/\.webp$/, "");
}

function ProjectStory({project, open, onVisit}: { project: Project; open: OpenGallery; onVisit: () => void }) {
  const [chapter, setChapter] = useState(() => Math.max(0, project.chapters.findIndex(s => s.photos.includes(project.cover))));
  const [index, setIndex] = useState(0);
  const step = project.chapters[chapter];
  const photos = project.chapters.flatMap(x => x.photos);
  const selected = step.photos[index];
  const position = photos.indexOf(selected);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = new URLSearchParams(location.search).get("photo");
    if (!key) return;
    const i = project.chapters.findIndex(c => c.photos.some(p => photoKey(p) === key));
    if (i < 0) return;
    const frame = requestAnimationFrame(() => {
      setChapter(i);
      setIndex(project.chapters[i].photos.findIndex(p => photoKey(p) === key));
    });
    return () => cancelAnimationFrame(frame);
  }, [project]);
  useEffect(() => {
    const bar = strip.current;
    const active = bar?.children[position] as HTMLElement | undefined;
    if (bar && active) bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
  }, [position]);
  function select(i: number, j = 0) {
    const url = new URL(location.href);
    url.searchParams.set("photo", photoKey(project.chapters[i].photos[j]));
    url.hash = project.id;
    history.replaceState(history.state, "", url);
    setChapter(i); setIndex(j);
    track("project_stage", { project: project.id, stage: i+1, photo: j+1 });
  }
  function next(delta: number) {
    const target = photos[(position + photos.length + delta) % photos.length];
    const i = project.chapters.findIndex(s => s.photos.includes(target));
    select(i, project.chapters[i].photos.indexOf(target));
  }
  return <article className="vj-story" id={project.id}>
    <div className="vj-copy">
      <p className="vl-kicker">{project.region}</p>
      <h2>{project.title}</h2><p>{project.intro}</p>
      <div className="vj-stages" role="group" aria-label={"Этапы · " + project.title}>
        {project.chapters.map((s,i) => <button key={s.date} className={s.date === "Обзор" ? "vj-overview" : undefined} type="button" aria-pressed={i===chapter} onClick={() => select(i)}><span>{s.date}</span>{s.label}</button>)}
      </div>
      <div aria-live="polite" className="vj-text"><h3>{step.title}</h3><p>{step.text}</p></div>
      <button type="button" onClick={onVisit} className="vl-btn vl-btn-primary">Договориться о просмотре <FrameIcon/></button>
    </div>
    <div className="vj-viewer">
      <button className="vl-image-trigger vj-frame" data-wide={(selected.width ?? 0) > (selected.height ?? 0)} type="button" aria-label={"Увеличить фото · " + selected.caption} onClick={e => open(photos, position, e.currentTarget)}>
        <VelaMedia view={selected} sizes="(max-width: 760px) 100vw, 580px" priority={project===projects[0]} />
        <span className="vl-enlarge"><FrameIcon expand/></span>
      </button>
      <div className="vj-legend"><small aria-live="polite">{position+1} / {photos.length} · {selected.label ?? step.label}</small>
        <button type="button" aria-label="Назад по стройке" onClick={() => next(-1)}>←</button>
        <button type="button" aria-label="Дальше по стройке" onClick={() => next(1)}>→</button>
      </div>
      <p className="vj-caption" aria-live="polite">{selected.caption}</p>
      <div ref={strip} className="vj-strip">{photos.map((item, k) =>
        <button key={item.src} type="button" aria-pressed={k===position} aria-label={item.caption} onClick={() => next(k-position)}><VelaMedia view={item} sizes="96px"/></button>)}</div>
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
  const [land,setLand] = useState<Land>("undecided");
  return <div className="vl-page vj">
    <header className="vl-header"><div className="vl-wrap vj-header">
      <a href={back} className="vl-brand"><img src="/brand/ikioma-symbol.svg" alt="" width="29" height="31"/>ИКИОМА</a>
      <a href={back+"#finance"} className="vj-link">Рассчитать ВЕЛА <FrameIcon/></a>
    </div></header>
    <main className="vl-wrap">
      <div className="vj-top"><div><p className="vl-kicker">Дневник строительства</p><h1>Наши объекты</h1></div>
        {projects.length > 1 && <nav aria-label="Разделы дневника">{projects.map(p => <a key={p.id} href={"#"+p.id}>{p.title} ↓</a>)}</nav>}</div>
      {projects.map(p => <ProjectStory key={p.id} project={p} open={(items, index, trigger) => {
        setGallery({items,index,trigger}); track("project_photo",{project:p.id,index});
      }} onVisit={() => {setVisit(p.title);track("lead_open",{kind:"visit",project:p.id});}}/>)}
    </main>
    <section className="vl-contact-band"><div className="vl-wrap vl-contact-inner"><h2>Планируете <em>свой дом?</em></h2>
      <div><a className="vl-btn vl-btn-primary" href={back+"#finance"}>Выбрать комплектацию <FrameIcon/></a><a href={back+"#plan"}>Планировка ВЕЛА →</a></div>
    </div></section>
    <footer className="vl-footer"><div className="vl-wrap"><LegalFooter/></div></footer>
    <GalleryDialog gallery={gallery} setGallery={setGallery}/>
    <VelaLead kind={visit ? "visit" : null} context={visit ? "Хочу договориться о просмотре дома в " + visit + "." : ""} close={() => setVisit("")} selection={[]} quote={estimate([])} land={land} setLand={setLand} mortgage={null} track={track}/>
  </div>;
}

const technology = [
  ["СИП-панель", "Между двумя плитами обшивки находится слой утеплителя. На торце панели видны все три слоя. Марку и толщину материалов указывают в спецификации дома.", "Толщина панелей и состав обшивки", stages[3].photos[2]],
  ["Пол и основание", "Перекрытие опирается на обвязку. На площадке в кадре использованы сваи. Для вашего дома основание подбирают с учётом грунта и рельефа.", "Тип основания и узел опирания перекрытия", stages[1].photos[0]],
  ["Стены и перегородки", "Наружные панели формируют контур дома. На фото внутри виден каркас перегородок. До отделки удобно сверить расположение дверей с планом и согласовать выводы для розеток.", "Размеры проёмов и расположение перегородок", stages[3].photos[1]],
  ["Крыша и терраса", "Здесь крыша закрывает и вход, и террасу. В расчёте ВЕЛА покрытие кровли, водосток и отделка террасы идут разными строками.", "Покрытие, примыкания и отвод воды", catalog.photos[1]],
  ["Тепло и вентиляция", "На комфорт зимой влияют стыки панелей, окна и воздухообмен. Для постоянного проживания заранее обсуждаем отопление, приток воздуха в комнаты и вытяжку из кухни и санузла.", "Схема вентиляции и мощность отопления", catalog.photos[5]],
] as const;
export function Technology({open, ask}: {open: OpenGallery; ask: (message:string)=>void}) {
  const [active,setActive] = useState(0);
  const [title, body, check, photo] = technology[active];
  return <section className="vj-tech" id="technology" tabIndex={-1}>
    <div className="vl-wrap vl-section">
      <p className="vl-kicker">Технология · фотографии со стройки</p>
      <h2>Как устроен дом</h2>
      <div className="vj-tech-grid">
        <figure><button type="button" className="vl-image-trigger" aria-label={"Рассмотреть · " + photo.caption} onClick={e=>open(technology.map(x=>x[3]),active,e.currentTarget)}>
          <VelaMedia view={photo} sizes="(max-width: 760px) 100vw, 600px"/><span className="vl-enlarge"><FrameIcon expand/></span>
        </button><figcaption>{photo.caption}</figcaption></figure>
        <div>{technology.map(([label],i)=><div className="vj-part" key={label}>
          <button type="button" aria-expanded={i===active} onClick={()=>{setActive(i);track("technology_view",{part:i+1});}}>{label}<span>{i===active?"−":"+"}</span></button>
          {active===i && <div><p>{body}</p><small>Что проверить в проекте</small><strong>{check}</strong></div>}
        </div>)}
        <button className="vl-text-button" type="button" onClick={()=>ask("Вопрос по технологии. " + title + " — " + check.toLowerCase() + ".")}>Задать вопрос по технологии <FrameIcon/></button></div>
      </div>
    </div>
  </section>;
}
