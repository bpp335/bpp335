import { asset } from "../lib/asset.js";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

/**
 * สไลด์ภาพเด่น: ลำดับใน DOM คือสถานะ — ชิ้นที่ 2 คือภาพหลัก ชิ้นที่ 3–5 คือการ์ดด้านขวา
 * CSS ใน index.css ทำแอนิเมชันจากตำแหน่ง nth-child
 * เลื่อนโดยย้าย DOM node ทีละชิ้น (append/prepend) เพื่อให้ transition ลื่นที่สุด
 * คอมโพเนนต์นี้ถูก remount เมื่อรายการสไลด์เปลี่ยน (key ที่ฝั่งผู้เรียก)
 */
export default function HeroSlider({ slides }) {
  const box = useRef();
  const busy = useRef(0);
  const timer = useRef();

  const lock = () => { const t = Date.now(); if (t - busy.current < 850) return false; busy.current = t; return true; };
  const next = () => { const b = box.current; b && b.append(b.firstElementChild); };
  const prev = () => { const b = box.current; b && b.prepend(b.lastElementChild); };
  const stop = () => clearInterval(timer.current);
  const start = () => {
    stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && slides.length > 1) timer.current = setInterval(next, 6000);
  };

  useEffect(() => {
    if (slides.length > 1) prev(); // ให้สไลด์แรกเป็นภาพหลัก
    start();
    return stop;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onItemClick = (e) => {
    const it = e.target.closest(".item");
    if (!it || e.target.closest("a")) return;
    const i = [...box.current.children].indexOf(it);
    if (i >= 2 && lock()) { for (let k = 1; k < i; k++) next(); start(); }
  };

  return (
    <div className="wrap pt-[clamp(14px,2.2vw,26px)]">
      <section
        className="relative h-[560px] overflow-hidden rounded-3xl bg-deep text-white shadow-hero min-[601px]:h-[clamp(420px,42vw,600px)]"
        aria-roledescription="carousel" aria-label="ภาพเด่น" onMouseEnter={stop} onMouseLeave={start}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" && lock()) { next(); start(); }
          if (e.key === "ArrowLeft" && lock()) { prev(); start(); }
        }}>
        <div ref={box} className="slides absolute inset-0" onClick={onItemClick}>
          {slides.map((s, idx) => (
            <div key={idx} className="item" style={{ backgroundImage: `url("${s.img}")` }}>
              <div className="content">
                {s.logo && <img className="hlogo mb-3 block h-auto w-[clamp(70px,8vw,104px)] drop-shadow-[0_4px_14px_#0009]" src={asset("logo.png")} alt="ตราตำรวจตระเวนชายแดน" />}
                {s.date && <div className="sdate text-[15px] text-[#ddd6f0]">{s.date}</div>}
                <div className="name text-[clamp(30px,4.2vw,54px)] font-extrabold leading-[1.1] [text-shadow:0_2px_18px_#0007]">{s.title}</div>
                <div className="des mb-5 mt-3 text-[clamp(15px,1.4vw,18px)] text-[#f1eefb]">{s.des}</div>
                <Link className="btn btn-light" to={s.href}>{s.btn}</Link>
              </div>
            </div>
          ))}
        </div>
        {slides.length > 1 && (
          <div className="absolute bottom-[150px] left-[clamp(22px,4vw,56px)] z-[5] flex gap-2.5 min-[601px]:bottom-6">
            {[["‹", "ภาพก่อนหน้า", prev], ["›", "ภาพถัดไป", next]].map(([ch, label, fn]) => (
              <button key={ch} type="button" aria-label={label} onClick={() => { if (lock()) { fn(); start(); } }}
                className="h-[46px] w-[46px] rounded-full border border-white/50 bg-white/15 text-[26px] leading-none text-white backdrop-blur hover:bg-white hover:text-p">{ch}</button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
