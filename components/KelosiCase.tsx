"use client";
/* eslint-disable @next/next/no-img-element -- local construction photographs */
import { useState, type MouseEvent } from "react";
import { track } from "./vela-events";
import { area, total, data } from "./kelosi-price";
import { money } from "./vela-calculations";
import { FrameIcon } from "./VelaGallery";

function jump(e: MouseEvent<HTMLAnchorElement>) {
  if(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const hash = e.currentTarget.hash;
  const section = document.getElementById(hash.slice(1));
  if(!section) return;
  e.preventDefault();
  const url = new URL(location.href);
  url.searchParams.delete("photo");
  url.hash = hash;
  history.replaceState(history.state,"",url);
  section.scrollIntoView({block:"start",behavior:"instant"});
}

const pairs = [
  { title:"Фасад", key:"front", before:"/vela/kelosi-terrace.webp", after:"/journal/winter.webp", from:"2 октября", to:"9 декабря",
    left:"Терраса до остекления", right:"Фасад с деревянной обшивкой и ступенями",
    text:"В октябре на террасу выходили два открытых проёма. К декабрю в них установили окна до пола, стену обшили деревом, а у входа появилась лестница." },
  { title:"Холл", key:"hall", before:"/journal/hall.webp", after:"/journal/hall-doors.webp", from:"8 ноября", to:"12 декабря",
    left:"Проёмы в холле перед отделкой", right:"Светлые стены и двери в холле",
    text:"В ноябре в холле были видны перегородки с мембраной. В декабре стены обшили деревом, уложили пол и установили белые двери." }
];

function Comparison() {
  const [which,choose] = useState(0);
  const [split,move] = useState(50);
  const pair = pairs[which];
  return <section id="compare" className="kc-pair">
    <div><p className="vl-kicker">Келози · 2026</p><h2>Как менялся дом</h2>
      <div className="kc-tabs" role="group" aria-label="Что сравнить">{pairs.map((p,i)=>
        <button key={p.key} type="button" aria-pressed={i===which} onClick={()=>{choose(i);move(50);track("kelosi_compare",{view:p.key});}}>{p.title}</button>)}</div>
      <p aria-live="polite">{pair.text}</p>
      <a onClick={jump} className="vl-text-button" href="#kelosi-diary">Все этапы стройки <FrameIcon/></a>
    </div>
    <figure>
      <div className={"kc-slider kc-"+pair.key}>
        <img key={pair.after} className="kc-after" src={pair.after} alt={pair.right} loading="lazy"/>
        <div style={{clipPath:"inset(0 "+(100-split)+"% 0 0)"}}><img key={pair.before} className="kc-before" src={pair.before} alt={pair.left} loading="lazy"/></div>
        <span aria-hidden="true" style={{left:split+"%"}}><b>↔</b></span>
        <input type="range" min="0" max="100" value={split} aria-label={"Сравнить фотографии · "+pair.title} aria-valuetext={pair.from+" — "+split+"%, "+pair.to+" — "+(100-split)+"%"} onChange={e=>move(Number(e.currentTarget.value))}/>
      </div>
      <figcaption><button type="button" onClick={()=>move(100)}>{pair.from}</button><small>Потяните за линию</small><button type="button" onClick={()=>move(0)}>{pair.to}</button></figcaption>
    </figure>
  </section>;
}

export default function KelosiCase({visit,request}:{visit:()=>void;request:()=>void}) {
  return <>
    <section className="kc-hero" id="kelosi">
      <div>
        <p className="vl-kicker">Ленинградская область · Идёт отделка</p>
        <h2>Дом в Келози</h2>
        <a className="kc-price" onClick={jump} href="#kelosi-estimate"><strong>{money(total)}</strong><small>Строительство под ключ · без участка</small></a>
        <p>Из гостиной с высоким потолком можно выйти на террасу. Она тянется вдоль всего фасада, а общая крыша укрывает и террасу, и вход в дом.</p>
        <dl><div><dt>Габариты дома</dt><dd>8 × 12 м</dd></div><div><dt>Терраса</dt><dd>3 × 8 м</dd></div><div><dt>Этажей</dt><dd>1</dd></div></dl>
        <div className="kc-actions"><button type="button" className="vl-btn vl-btn-primary" onClick={visit}>Записаться на просмотр</button><a onClick={jump} className="vl-btn vl-btn-outline" href="#kelosi-estimate">Смета дома</a></div>
        <div className="kc-nav"><a className="kc-price-jump" onClick={jump} href="#kelosi-estimate">Смета ↓</a><a onClick={jump} href="#compare">Сравнить фото ↓</a><a onClick={jump} href="#kelosi-diary">Дневник стройки ↓</a></div>
      </div>
      <figure><img src="/showcase/winter.webp" width="1086" height="1448" fetchPriority="high" alt="Дом в Келози с крытой террасой зимой"/><figcaption>9 декабря 2026 · Фасад · Ретушь · <a style={{textDecoration:"underline"}} href="/journal/winter.webp">Оригинал</a></figcaption></figure>
    </section>
    <Comparison/>
    <KelosiEstimate request={request}/>
    <button className="kc-mobile vl-btn vl-btn-primary" type="button" onClick={visit}>Записаться на просмотр <FrameIcon/></button>
  </>;
}

function KelosiEstimate({request}:{request:()=>void}) {
  return <section className="kc-cost" id="kelosi-estimate">
    <div><p className="vl-kicker">Келози · {data.date}</p><h2>Смета дома под ключ</h2>
      <p>В расчёт входят дом и крытая терраса. Обе площади считаем по единой ставке {money(data.rate)}/м².</p>
      <dl className="kc-totals">
        <div><dt>Дом · {data.house} м² по габаритам</dt><dd>{money(data.house*data.rate)}</dd></div>
        <div><dt>Терраса · {data.terrace} м²</dt><dd>{money(data.terrace*data.rate)}</dd></div>
        <div><dt>Итого · {area} м²</dt><dd>{money(total)}</dd></div>
      </dl>
      <p>{data.note}</p>
      <div className="kc-actions"><button type="button" className="vl-btn vl-btn-primary" onClick={request}>Рассчитать для моего участка</button>
        <a className="vl-btn vl-btn-outline" href="/journal/kelosi.pdf" download="IKIOMA-Kelosi.pdf" onClick={()=>track("kelosi_pdf")}>Скачать PDF</a></div>
    </div>
    <div className="kc-list">
      <h3>Что входит в {money(total)}</h3>
      <dl>{data.scope.map(([title,text])=><div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
    </div>
  </section>;
}
