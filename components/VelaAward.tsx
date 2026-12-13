"use client";
import { useRef, useState } from "react";

function Diploma() {
  return <span className="va-paper">
    {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
    <img src="/kaissa/vela.webp" loading="lazy" width="1152" height="1536" alt="Диплом номинанта VELA. Премия «Каисса» 2026" />
  </span>;
}

export default function VelaAward() {
  const panel = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  return <section id="kaissa" className="vl-wrap va-block" aria-labelledby="va-title">
    <button className="va-show" aria-haspopup="dialog" onClick={()=>panel.current?.showModal()}>
      <span className="va-copy">
        <span className="vl-kicker">Премия в сфере недвижимости · 2026</span>
        <span id="va-title">ВЕЛА — номинант премии «Каисса»</span>
        <span className="va-text">Номинация «Лучший проект Ленинградской области: выбор для жизни за городом»</span>
        <span className="va-open">Открыть диплом <svg aria-hidden="true" viewBox="0 0 24 24" style={{verticalAlign:"middle",marginLeft:6,width:17}}><path d="M5 19 19 5M6 5h13v13"/></svg></span>
      </span>
      <span className="va-mat"><Diploma /></span>
    </button>
    <dialog ref={panel} className="va-panel" aria-label="Диплом ВЕЛА" onClose={()=>setZoom(false)} onClick={e=>{if(e.target===panel.current)panel.current.close()}}>
      <div className="va-tools">
        <button onClick={()=>setZoom(!zoom)}>{zoom?"По размеру экрана":"Увеличить"}</button>
        <button onClick={()=>panel.current?.close()}>Закрыть ×</button>
      </div>
      <div className="va-scroll" onClick={e=>{if(e.target===e.currentTarget)panel.current?.close()}}>
        <button aria-label="Изменить масштаб" className={zoom?"va-full va-zoom":"va-full"} onClick={()=>setZoom(!zoom)}><Diploma /></button>
      </div>
    </dialog>
  </section>;
}
