import { asset } from "../lib/asset.js";
import { useState } from "react";
import { Link } from "react-router-dom";
import { SITE } from "../config.js";
import { sb, q, fileUrl, removeFiles } from "../lib/supabase.js";
import { cmdName, thDate } from "../lib/format.js";
import { useAuth } from "../lib/auth.jsx";
import { useData } from "../lib/useData.js";
import HeroSlider from "../components/HeroSlider.jsx";
import { AlbumCard, Grid5, NewsCard, coverUrl } from "../components/Cards.jsx";
import { ConfirmDelete, ErrorBox, Loading, NotConfigured, useToast } from "../components/ui.jsx";
import { LeaderForm } from "../components/AdminForms.jsx";

const STATIC_SLIDES = [
  { img: asset("hero.jpg"), title: SITE.unitFull, des: "ติดตามข่าวสาร ภารกิจของหน่วย และกิจกรรมของกองร้อย", href: "/news", btn: "ข่าวสารล่าสุด", logo: true },
  { img: asset("camp-sign.jpg"), title: "ภาพกิจกรรม", des: "ภาพบรรยากาศการปฏิบัติงานและกิจกรรมของกำลังพล", href: "/activities", btn: "ดูภาพกิจกรรม" }
];

function Photo({ path, className }) {
  return path
    ? <img src={fileUrl(path)} alt="" className={`h-[150px] w-[120px] rounded-[14px] object-cover max-[600px]:h-[120px] max-[600px]:w-24 ${className || ""}`} />
    : <img src={asset("no-image.png")} alt="ไม่มีรูปภาพ" className="noph h-[150px] w-[120px] rounded-[14px] max-[600px]:h-[120px] max-[600px]:w-24" />;
}

function LeaderCard({ photo, name, position, children }) {
  return (
    <div className="card flex flex-[0_1_250px] flex-col items-center gap-2 p-[18px] text-center max-[600px]:flex-[0_1_calc(50%-6px)] max-[600px]:px-2 max-[600px]:py-3.5">
      <Photo path={photo} />
      <b className="text-[15.5px] leading-snug max-[600px]:text-[13.5px]">{name}</b>
      <small className="text-mute">{position}</small>
      {children}
    </div>
  );
}

export default function Home() {
  const { admin } = useAuth();
  const toast = useToast();
  const [modal, setModal] = useState(null);

  const { data, error, loading, reload } = useData(async () => {
    if (!sb) return null;
    const [leaders, cur, news, albums] = await Promise.all([
      q(sb.from("leaders").select("*").order("sort")),
      q(sb.from("commanders").select("*").is("end_month", null).order("start_month", { ascending: false }).limit(1)),
      q(sb.from("news").select("id,title,published_on,photos(path,sort)").order("published_on", { ascending: false }).order("id", { ascending: false }).limit(10)),
      q(sb.from("albums").select("id,title,taken_on,photos(path,sort)").order("taken_on", { ascending: false }).order("id", { ascending: false }).limit(10))
    ]);
    return { leaders, cur: cur[0], news, albums };
  }, []);

  const newsSlides = (data?.news || []).filter((n) => n.photos?.length).slice(0, 4).map((n) => ({
    img: coverUrl(n.photos), title: n.title, des: "ข่าวประชาสัมพันธ์", date: thDate(n.published_on), href: `/news/${n.id}`, btn: "อ่านข่าว"
  }));
  const slides = [...STATIC_SLIDES, ...newsSlides];

  const body = (render) => (loading ? <Loading /> : error ? <ErrorBox error={error} /> : !data ? <p className="empty">ยังไม่มีข้อมูล</p> : render(data));

  return (
    <>
      <HeroSlider key={slides.length} slides={slides} />
      {!sb && <div className="wrap"><NotConfigured /></div>}

      <section className="band bg-soft"><div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <div><h2 className="h2">ผู้บังคับบัญชา</h2><p className="sub">สายการบังคับบัญชาของกองร้อย</p></div>
          {admin && <button className="btn btn-sm" onClick={() => setModal({ t: "leader" })}>+ เพิ่มผู้บังคับบัญชา</button>}
        </div>
        {body((d) => (
          <div className="flex flex-wrap justify-center gap-5 max-[600px]:gap-3">
            {d.leaders.map((l) => (
              <LeaderCard key={l.id} photo={l.photo_path} name={l.name} position={l.position}>
                {admin && <span className="flex gap-2">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal({ t: "leader", l })}>แก้ไข</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setModal({ t: "del", l })}>ลบ</button>
                </span>}
              </LeaderCard>
            ))}
            {d.cur && <LeaderCard photo={d.cur.photo_path} name={cmdName(d.cur)} position="ผบ.ร้อย ตชด.335" />}
            {!d.leaders.length && !d.cur && <p className="empty">ยังไม่มีข้อมูล</p>}
          </div>
        ))}
      </div></section>

      <section className="band"><div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <div><h2 className="h2">ข่าวประชาสัมพันธ์</h2><p className="sub">ภารกิจและกิจกรรมล่าสุดของกองร้อย</p></div>
          <Link to="/news" className="whitespace-nowrap font-medium text-p2 hover:underline">ดูทั้งหมด ›</Link>
        </div>
        {body((d) => d.news.length ? <Grid5>{d.news.map((n) => <NewsCard key={n.id} n={n} />)}</Grid5> : <p className="empty">ยังไม่มีข่าว</p>)}
      </div></section>

      <section className="band bg-soft"><div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <h2 className="h2">ภาพกิจกรรม</h2>
          <Link to="/activities" className="whitespace-nowrap font-medium text-p2 hover:underline">ดูทั้งหมด ›</Link>
        </div>
        {body((d) => d.albums.length ? <Grid5>{d.albums.map((a) => <AlbumCard key={a.id} a={a} />)}</Grid5> : <p className="empty">ยังไม่มีภาพกิจกรรม</p>)}
      </div></section>

      {modal?.t === "leader" && <LeaderForm l={modal.l} count={data?.leaders.length || 0} onClose={() => setModal(null)} onDone={() => { toast("บันทึกแล้ว"); reload(); }} />}
      {modal?.t === "del" && <ConfirmDelete message={`ลบ ${modal.l.name} (${modal.l.position})`} onClose={() => setModal(null)}
        onConfirm={async () => { await removeFiles([modal.l.photo_path]); await q(sb.from("leaders").delete().eq("id", modal.l.id)); }}
        onDone={() => { toast("ลบแล้ว"); reload(); }} />}
    </>
  );
}
