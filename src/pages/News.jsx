import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { sb, q, fileUrl, removeFiles } from "../lib/supabase.js";
import { sortPhotos, thDate } from "../lib/format.js";
import { useAuth } from "../lib/auth.jsx";
import { useData } from "../lib/useData.js";
import { Grid5, NewsCard } from "../components/Cards.jsx";
import { ConfirmDelete, ErrorBox, Gallery, Loading, NotConfigured, PageHero, Pager, useToast } from "../components/ui.jsx";
import { NewsForm } from "../components/AdminForms.jsx";
import NotFound from "./NotFound.jsx";

const SIZE = 10;

export function NewsList() {
  const [sp] = useSearchParams();
  const page = Math.max(1, +sp.get("p") || 1);
  const { admin } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const { data, error, loading } = useData(async () => sb
    ? q(sb.from("news").select("id,title,published_on,photos(path,sort)", { count: "exact" })
      .order("published_on", { ascending: false }).order("id", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1))
    : { data: [], count: 0 }, [page]);

  return (
    <>
      <PageHero title="ข่าวประชาสัมพันธ์" />
      <section className="band"><div className="wrap">
        <NotConfigured />
        {admin && <div className="mb-[18px]"><button className="btn" onClick={() => setAdding(true)}>+ เพิ่มข่าว</button></div>}
        {loading ? <Loading /> : error ? <ErrorBox error={error} /> : data.data.length
          ? <Grid5>{data.data.map((n) => <NewsCard key={n.id} n={n} />)}</Grid5>
          : <p className="empty">ยังไม่มีข่าว</p>}
        {data && <Pager base="/news" page={page} total={data.count} size={SIZE} />}
      </div></section>
      {adding && <NewsForm onClose={() => setAdding(false)} onDone={(id) => { toast("เพิ่มข่าวแล้ว"); nav(`/news/${id}`); }} />}
    </>
  );
}

export function NewsDetail() {
  const { id } = useParams();
  const { admin } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const { data, error, loading, reload } = useData(async () => {
    if (!sb) return null;
    const [n] = await q(sb.from("news").select("*,photos(id,path,sort)").eq("id", id));
    const others = await q(sb.from("news").select("id,title,published_on").neq("id", id).order("published_on", { ascending: false }).limit(6));
    return n ? { n, others } : null;
  }, [id]);

  if (loading) return <><PageHero title="ข่าวประชาสัมพันธ์" /><Loading /></>;
  if (error) return <div className="wrap"><ErrorBox error={error} /></div>;
  if (!data) return <NotFound />;
  const { n, others } = data;
  const photos = sortPhotos(n.photos);

  return (
    <>
      <PageHero title={n.title} crumb="ข่าวประชาสัมพันธ์" />
      <section className="band"><div className="wrap grid items-start gap-6 min-[1001px]:grid-cols-[minmax(0,1fr)_300px]">
        <article className="card p-[clamp(20px,3vw,36px)]">
          <span className="text-sm text-mute">{thDate(n.published_on)}</span>
          {admin && <div className="mt-2.5 flex flex-wrap gap-2">
            <button className="btn btn-sm" onClick={() => setModal("edit")}>แก้ไขข่าว</button>
            <button className="btn btn-danger btn-sm" onClick={() => setModal("del")}>ลบข่าว</button>
          </div>}
          <Gallery urls={photos.map((p) => fileUrl(p.path))} />
          <p className="whitespace-pre-line">{n.body}</p>
        </article>
        <aside className="card p-[18px]">
          <h3 className="mb-2.5 text-[18.5px] font-bold">ข่าวอื่น ๆ</h3>
          {others.map((o) => (
            <Link key={o.id} to={`/news/${o.id}`} className="block border-t border-line py-2 hover:text-p2">
              {o.title}<br /><span className="text-sm text-mute">{thDate(o.published_on)}</span>
            </Link>
          ))}
        </aside>
      </div></section>
      {modal === "edit" && <NewsForm news={n} onClose={() => setModal(null)} onDone={() => { toast("บันทึกแล้ว"); reload(); }} />}
      {modal === "del" && <ConfirmDelete message={`ลบข่าว “${n.title}” และรูปทั้งหมด ${photos.length} รูป`} onClose={() => setModal(null)}
        onConfirm={async () => { await removeFiles(photos.map((p) => p.path)); await q(sb.from("news").delete().eq("id", n.id)); }}
        onDone={() => { toast("ลบข่าวแล้ว"); nav("/news"); }} />}
    </>
  );
}
