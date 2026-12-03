import { asset } from "../lib/asset.js";
import { Link } from "react-router-dom";
import { CONTENT } from "../content.js";
import { PageHero } from "../components/ui.jsx";

export function History() {
  return (
    <>
      <PageHero title="ประวัติความเป็นมา" crumb="เกี่ยวกับหน่วย" />
      <section className="band"><div className="wrap grid items-start gap-6 min-[1001px]:grid-cols-[minmax(0,1fr)_300px]">
        <article className="card p-[clamp(20px,3vw,36px)]">
          {CONTENT.history.map((p, i) => <p key={i} className="mb-4 indent-[2.5em]">{p}</p>)}
        </article>
        <aside className="card p-[18px]">
          <img src={asset("camp-sign.jpg")} alt="ป้ายกองร้อยตำรวจตระเวนชายแดนที่ 335" className="mb-2.5 rounded-xl" />
          <h3 className="mb-2.5 text-[18.5px] font-bold">เกี่ยวกับหน่วย</h3>
          {[["/vision", "วิสัยทัศน์ / พันธกิจ"], ["/commanders", "ทำเนียบผู้บังคับบัญชา"], ["/schools", "โรงเรียน ตชด."]].map(([to, t]) => (
            <Link key={to} to={to} className="block border-t border-line py-2 hover:text-p2">{t}</Link>
          ))}
        </aside>
      </div></section>
    </>
  );
}

export function Vision() {
  const h = "mb-3 text-2xl font-extrabold";
  return (
    <>
      <PageHero title="วิสัยทัศน์ / พันธกิจ" crumb="เกี่ยวกับหน่วย" />
      <section className="band"><div className="wrap"><div className="card p-[clamp(20px,3vw,36px)]">
        <h2 className={`${h} text-center`}>วิสัยทัศน์</h2>
        <p className="mx-auto mb-8 mt-3 max-w-[60ch] text-center text-[19px]">“{CONTENT.vision}”</p>
        <h2 className={h}>พันธกิจ</h2>
        <ol className="list-decimal pl-6">{CONTENT.missions.map((m) => <li key={m} className="mb-2.5">{m}</li>)}</ol>
        <h2 className={`${h} mt-7`}>คุณลักษณะตำรวจตระเวนชายแดน</h2>
        <p>ตชด. เป็นหน่วยที่มีคุณลักษณะสำคัญ 3 ประการ คือ</p>
        <ol className="list-decimal pl-6">{CONTENT.traits.map((m) => <li key={m} className="mb-2.5">{m}</li>)}</ol>
      </div></div></section>
    </>
  );
}

export function Schools() {
  return (
    <>
      <PageHero title="โรงเรียนตำรวจตระเวนชายแดน" crumb="เกี่ยวกับหน่วย" />
      <section className="band"><div className="wrap">
        <p className="sub mb-5 mt-0">โรงเรียน ตชด. ในความรับผิดชอบของกองร้อย {CONTENT.schools.length} แห่ง</p>
        <div className="grid gap-5 min-[601px]:grid-cols-2">
          {CONTENT.schools.map((s) => (
            <div key={s.name} className="card p-4">
              <h3 className="text-[18.5px] font-bold">{s.name}</h3>
              <iframe src={s.map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`แผนที่ ${s.name}`} allowFullScreen
                className="mt-2.5 h-[280px] w-full rounded-xl border-0" />
            </div>
          ))}
        </div>
      </div></section>
    </>
  );
}
