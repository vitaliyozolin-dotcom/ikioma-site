"use client";
import { useState } from "react";
import { track } from "./vela-events";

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
      <p className="sip-note">{i===0?"В Келози толщина наружной панели — 174 мм вместе с обшивками.":i===1?"Прямой угол сам по себе не исключает мостик холода. Посмотрите, как устроен стык.":"Теплопотери конкретного узла показывает теплотехнический расчёт."}</p>
    </div>
    <figure>
      <svg viewBox="0 0 480 280" role="img" aria-label={["Поперечный разрез панели с двумя обшивками и слоем утеплителя","План примыкания двух стен под прямым углом","Две панели соединены утеплённой вставкой, со стороны помещения шов герметизирован"][i]}>
        <defs>
          <pattern id="sip-fibre" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#dfae75"/><path d="M1 1l5 4m3 1l-5 5M8 3l4-2" stroke="#99643d" strokeWidth="1.3"/></pattern>
          <pattern id="sip-core" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f3eedc"/><circle cx="4" cy="4" r="1" fill="#aaa78f"/></pattern>
        </defs>
        <g fill="#faf6ea" fontSize="17">
        {i===0?<g>
          <path fill="url(#sip-fibre)" d="M32 43h225v22H32zM32 213h225v22H32z"/>
          <path fill="url(#sip-core)" d="M32 77h225v124H32z"/>
          <path stroke="currentColor" d="M262 54h35M262 139h35M262 224h35"/>
          <text x="309" y="60">Обшивка</text><text x="309" y="145">Утеплитель</text><text x="309" y="230">Обшивка</text>
        </g>:i===1?<g>
          <path fill="url(#sip-fibre)" d="M52 32h380v70H122v150H52z"/>
          <path fill="url(#sip-core)" d="M62 42h360v50H62zM62 103h50v139H62z"/>
          <path d="M52 102h70M123 148h45v-45" stroke="#be5f30" strokeWidth="3" fill="none"/>
          <text x="184" y="152" fontSize="34">90°</text><text x="184" y="196">Внутри комнаты</text>
        </g>:<g>
          <text x="240" y="35" textAnchor="middle">Утеплённая вставка</text>
          <path fill="url(#sip-fibre)" d="M24 80h214v116H24zM242 80h214v116H242z"/>
          <path fill="url(#sip-core)" d="M24 92h168v92H24zM288 92h168v92H288zM196 104h88v68h-88z"/>
          <path d="M240 44v72M240 203v28" stroke="#e6793d" strokeWidth="2"/>
          <path stroke="#e6793d" strokeWidth="7" d="M208 198h64"/>
          <text x="240" y="255" textAnchor="middle">Герметизация изнутри</text>
        </g>}
        </g>
      </svg>
      <figcaption>Схема для пояснения. Конструкцию соединений определяет проектировщик.</figcaption>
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
