"use client";
import { useState } from "react";
import { track } from "./vela-events";

import "./sip-model.css";

const models = [
  ["panel", "Между двумя плитами ОСП расположен слой утеплителя."],
  ["corner", "Вид изнутри. Торец одной панели примыкает к плоскости другой под углом 90°."],
  ["joint", "В центре — утеплённая вставка. При сборке она входит в пазы обеих панелей."]
];

const views = [
  ["Панель", "Три слоя работают вместе", "Две жёсткие обшивки приклеены к сердцевине. При изгибе обшивки воспринимают растяжение и сжатие, а сердцевина удерживает их на расстоянии и передаёт усилия между ними. Она же служит утеплителем."],
  ["Угол 90°", "Прямой угол помогает с отделкой", "В прямоугольной комнате легче поставить угловую кухню без клиновидной щели. Панели раскраивают по размерам проекта. После сборки геометрию проверяют по длинам стен, диагоналям и вертикали углов."],
  ["Стык", "Как сохранить тепло на стыке", "Внутри панели утеплитель идёт сплошным слоем. На стыке сплошная деревянная вставка проводит больше тепла. Где позволяет расчёт нагрузки, утеплённая вставка уменьшает этот эффект. Герметизация шва отдельно защищает от сквозняка."]
];
export default function SipDetail(){
  const [i,choose]=useState(0);
  return <div className="sip-detail">
    <div>
      <div role="group" aria-label="Что рассмотреть" className="sip-switch">{views.map(([label],n)=>
        <button key={label} type="button" aria-pressed={i===n} onClick={()=>{choose(n);track("sip_detail",{part:n+1});}}>{label}</button>)}</div>
      <div aria-live="polite"><h3>{views[i][1]}</h3><p>{views[i][2]}</p></div>
      <p className="sip-note">{i===0?"В Келози толщина наружной панели — 174 мм вместе с обшивками.":i===1?"Прямой угол сам по себе не исключает мостик холода. Посмотрите, как устроен стык.":"На модели показан принцип соединения. Конструкцию стыка определяет проектировщик."}</p>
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
    <a href="https://bsesc.energy.gov/energy-basics/sips">Минэнерго США · Устройство и теплоизоляция СИП</a>
    <a href="https://cchrc.org/wp-content/uploads/media/SIPs_Report.pdf#page=5">CCHRC · История панелей и опыт строительства на Аляске</a>
    <a href="https://www.sips.org/documents/RSMeans-SIP-Time-Motion-Study.pdf#page=6">RSMeans · Сравнение трудозатрат на одном доме в США</a>
    <a href="https://basc.pnnl.gov/resource-guides/air-sealing-structural-insulated-panel-sip-seams">PNNL · Стыки, теплопотери и герметичность</a>
    <a href="https://buildingscience.com/documents/enclosures-that-work/high-r-value-wall-assemblies/high-r-wall-sips-wall-construction">Building Science Corporation · Защита стен от влаги</a>
    <a href="https://www.epa.gov/indoor-air-quality-iaq/what-should-i-know-about-formaldehyde-and-indoor-air-quality">EPA · Древесные плиты и воздух в доме</a>
  </details>;
}
