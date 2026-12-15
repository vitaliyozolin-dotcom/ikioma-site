"use client";
import { useState } from "react";
import { track } from "./vela-events";

import "./sip-model.css";

const models = [
  ["panel", "Между двумя плитами ОСП расположен слой утеплителя."],
  ["corner", "Условная геометрическая иллюстрация угла 90°. Закладные детали, крепёж и герметизация здесь не показаны."],
  ["joint", "Один из возможных принципов соединения — утеплённая шпонка. Изображение не является монтажным узлом проекта ВЕЛА."]
];

const views = [
  ["Панель", "Три слоя работают вместе", "Две жёсткие обшивки приклеены к сердцевине. При изгибе обшивки воспринимают растяжение и сжатие, а сердцевина удерживает их на расстоянии и передаёт усилия между ними. Она же служит утеплителем."],
  ["Угол 90°", "Как соединяют панели в углу", "В типовых СИП-системах в торцах панелей предусматривают закладные элементы. Угол собирают с механическим креплением и герметизацией примыкания по рабочему проекту. Геометрию проверяют по диагоналям и вертикали."],
  ["Стык", "Как сохранить тепло на стыке", "Панели стыкуют через соединительный элемент в пазах, с механическим креплением и герметизацией шва. Вариант элемента — деревянный брус или утеплённая шпонка — зависит от несущей способности и теплотехнического расчёта."]
];
export default function SipDetail(){
  const [i,choose]=useState(0);
  return <div className="sip-detail">
    <div>
      <div role="group" aria-label="Что рассмотреть" className="sip-switch">{views.map(([label],n)=>
        <button key={label} type="button" aria-pressed={i===n} onClick={()=>{choose(n);track("sip_detail",{part:n+1});}}>{label}</button>)}</div>
      <div aria-live="polite"><h3>{views[i][1]}</h3><p>{views[i][2]}</p></div>
      <p className="sip-note">{i===0?"В Келози толщина наружной панели — 174 мм вместе с обшивками.":i===1?"Схема показывает геометрию, а не утверждённые конструктивные детали.":"Конкретный стык ВЕЛА подтверждается рабочими чертежами производителя."}</p>
    </div>
    <figure>
      <img src={`/sip/${models[i][0]}.webp`} width={1200} height={800}
        alt={models[i][1]} />
      <figcaption>{models[i][1]}</figcaption>
    </figure>
  </div>;
}

export function SipSources(){
  return <details className="sip-sources"><summary>Исследования и источники</summary>
    <a href="https://www.sipwall.ru/technical-docs/assembly-guide/naruzhnye-steny-pervogo-etazha/">SIPwall · Монтаж углов и стеновых соединений</a>
    <a href="https://sip-sib.ru/article-montazh.html">СИПСИБ · Соединительные элементы и герметизация</a>
    <a href="https://bsesc.energy.gov/energy-basics/sips">Минэнерго США · Устройство и теплоизоляция СИП</a>
    <a href="https://cchrc.org/wp-content/uploads/media/SIPs_Report.pdf#page=5">CCHRC · История панелей и опыт строительства на Аляске</a>
    <a href="https://www.sips.org/documents/RSMeans-SIP-Time-Motion-Study.pdf#page=6">RSMeans · Сравнение трудозатрат на одном доме в США</a>
    <a href="https://basc.pnnl.gov/resource-guides/air-sealing-structural-insulated-panel-sip-seams">PNNL · Стыки, теплопотери и герметичность</a>
    <a href="https://buildingscience.com/documents/enclosures-that-work/high-r-value-wall-assemblies/high-r-wall-sips-wall-construction">Building Science Corporation · Защита стен от влаги</a>
    <a href="https://www.epa.gov/indoor-air-quality-iaq/what-should-i-know-about-formaldehyde-and-indoor-air-quality">EPA · Древесные плиты и воздух в доме</a>
  </details>;
}
