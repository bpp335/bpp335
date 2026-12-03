import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { sb, q, fileUrl, removeFiles } from "../lib/supabase.js";
import { thDate } from "../lib/format.js";
import { useAuth } from "../lib/auth.jsx";
import { useData } from "../lib/useData.js";
import { CONTENT } from "../content.js";
import { ConfirmDelete, ErrorBox, Loading, NotConfigured, PageHero, useToast } from "../components/ui.jsx";
import { DocForm } from "../components/AdminForms.jsx";

const ALL = "ทั้งหมด";

export default function Documents() {
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("c") || ALL;
  const { admin } = useAuth();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("");
  const { data, error, loading, reload } = useData(async () => {
    if (!sb) return [];
    let qy = sb.from("documents").select("*").order("created_at", { ascending: false });
    if (cat !== ALL) qy = qy.eq("category", cat);
    return q(qy);
  }, [cat]);

  const rows = (data || []).filter((d) => d.title.toLowerCase().includes(filter.toLowerCase()));
  const th = "px-2.5 py-3 text-left text-sm font-semibold text-mute";
  return (
    <>
      <PageHero title="เอกสารเผยแพร่" />
      <section className="band"><div className="wrap">
        <NotConfigured />
        {admin && <div className="mb-[18px]"><button className="btn" onClick={() => setModal({ t: "add" })}>+ อัปโหลดเอกสาร (PDF)</button></div>}
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="ประเภทเอกสาร">
          {[ALL, ...CONTENT.docCategories].map((c) => (
            <button key={c} type="button" aria-pressed={c === cat} onClick={() => setSp(c === ALL ? {} : { c })}
              className={`min-h-[42px] rounded-full border px-4 text-[15px] ${c === cat ? "border-p bg-p text-white" : "border-line bg-white"}`}>{c}</button>
          ))}
        </div>
        <div className="card overflow-x-auto px-4 py-1.5">
          <input type="search" placeholder="ค้นหาชื่อเอกสาร…" className="my-3" value={filter} onChange={(e) => setFilter(e.target.value)} />
          {loading ? <Loading /> : error ? <ErrorBox error={error} /> : (
            <table className="w-full border-collapse text-[15.5px]">
              <thead><tr className="border-b border-line">
                <th className={`${th} w-14 text-right`}>#</th><th className={th}>ชื่อเอกสาร</th>
                <th className={`${th} max-[600px]:hidden`}>ประเภท</th><th className={th}>วันที่</th><th />
              </tr></thead>
              <tbody>
                {rows.map((d, i) => (
                  <tr key={d.id} className="border-b border-line">
                    <td className="px-2.5 py-3 text-right text-mute">{i + 1}</td>
                    <td className="px-2.5 py-3">{d.title}</td>
                    <td className="px-2.5 py-3 max-[600px]:hidden"><span className="tag">{d.category}</span></td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-sm text-mute">{thDate(d.created_at)}</td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-right">
                      <a className="btn btn-sm" href={fileUrl(d.file_path)} target="_blank" rel="noopener noreferrer">เปิด</a>
                      {admin && <> <button className="btn btn-danger btn-sm" onClick={() => setModal({ t: "del", d })}>ลบ</button></>}
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={5} className="empty">ไม่มีเอกสาร</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div></section>
      {modal?.t === "add" && <DocForm onClose={() => setModal(null)} onDone={() => { toast("อัปโหลดแล้ว"); reload(); }} />}
      {modal?.t === "del" && <ConfirmDelete message={`ลบเอกสาร “${modal.d.title}”`} onClose={() => setModal(null)}
        onConfirm={async () => { await removeFiles([modal.d.file_path]); await q(sb.from("documents").delete().eq("id", modal.d.id)); }}
        onDone={() => { toast("ลบแล้ว"); reload(); }} />}
    </>
  );
}
