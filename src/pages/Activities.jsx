import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { sb, q, fileUrl, removeFiles } from "../lib/supabase.js";
import { sortPhotos, thDate } from "../lib/format.js";
import { useAuth } from "../lib/auth.jsx";
import { useData } from "../lib/useData.js";
import { AlbumCard, Grid5 } from "../components/Cards.jsx";
import { ConfirmDelete, ErrorBox, Gallery, Loading, NotConfigured, PageHero, Pager, useToast } from "../components/ui.jsx";
import { AlbumForm, AlbumMoreForm } from "../components/AdminForms.jsx";
import NotFound from "./NotFound.jsx";

const SIZE = 10;

export function AlbumList() {
  const [sp] = useSearchParams();
  const page = Math.max(1, +sp.get("p") || 1);
  const { admin } = useAuth();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const { data, error, loading, reload } = useData(async () => sb
    ? q(sb.from("albums").select("id,title,taken_on,photos(path,sort)", { count: "exact" })
      .order("taken_on", { ascending: false }).order("id", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1))
    : { data: [], count: 0 }, [page]);

  return (
    <>
      <PageHero title="ภาพกิจกรรม" />
      <section className="band"><div className="wrap">
        <NotConfigured />
        {admin && <div className="mb-[18px]"><button className="btn" onClick={() => setAdding(true)}>+ เพิ่มอัลบั้มภาพ</button></div>}
        {loading ? <Loading /> : error ? <ErrorBox error={error} /> : data.data.length
          ? <Grid5>{data.data.map((a) => <AlbumCard key={a.id} a={a} />)}</Grid5>
          : <p className="empty">ยังไม่มีภาพกิจกรรม</p>}
        {data && <Pager base="/activities" page={page} total={data.count} size={SIZE} />}
      </div></section>
      {adding && <AlbumForm onClose={() => setAdding(false)} onDone={() => { toast("เพิ่มอัลบั้มแล้ว"); reload(); }} />}
    </>
  );
}

export function AlbumDetail() {
  const { id } = useParams();
  const { admin } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const { data: a, error, loading, reload } = useData(async () => {
    if (!sb) return null;
    const [row] = await q(sb.from("albums").select("*,photos(id,path,sort)").eq("id", id));
    return row || null;
  }, [id]);

  if (loading) return <><PageHero title="ภาพกิจกรรม" /><Loading /></>;
  if (error) return <div className="wrap"><ErrorBox error={error} /></div>;
  if (!a) return <NotFound />;
  const photos = sortPhotos(a.photos);

  return (
    <>
      <PageHero title={a.title} crumb="ภาพกิจกรรม" />
      <section className="band"><div className="wrap"><div className="card p-[clamp(20px,3vw,36px)]">
        <span className="text-sm text-mute">{thDate(a.taken_on)} · {photos.length} ภาพ</span>
        {admin && <div className="mt-2.5 flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => setModal("more")}>+ เพิ่มรูป</button>
          <button className="btn btn-danger btn-sm" onClick={() => setModal("del")}>ลบอัลบั้ม</button>
        </div>}
        {photos.length ? <Gallery urls={photos.map((p) => fileUrl(p.path))} /> : <p className="empty">ยังไม่มีรูป</p>}
      </div></div></section>
      {modal === "more" && <AlbumMoreForm album={a} onClose={() => setModal(null)} onDone={() => { toast("เพิ่มรูปแล้ว"); reload(); }} />}
      {modal === "del" && <ConfirmDelete message={`ลบอัลบั้ม “${a.title}” และรูปทั้งหมด ${photos.length} รูป`} onClose={() => setModal(null)}
        onConfirm={async () => { await removeFiles(photos.map((p) => p.path)); await q(sb.from("albums").delete().eq("id", a.id)); }}
        onDone={() => { toast("ลบอัลบั้มแล้ว"); nav("/activities"); }} />}
    </>
  );
}
