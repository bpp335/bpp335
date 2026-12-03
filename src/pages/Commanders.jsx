import { asset } from "../lib/asset.js";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { sb, q, fileUrl, removeFiles } from "../lib/supabase.js";
import { cmdName, thYear } from "../lib/format.js";
import { useAuth } from "../lib/auth.jsx";
import { useData } from "../lib/useData.js";
import { ConfirmDelete, ErrorBox, Loading, NotConfigured, PageHero, Pager, useToast } from "../components/ui.jsx";
import { CommanderForm } from "../components/AdminForms.jsx";

const SIZE = 10;

export default function Commanders() {
  const [sp] = useSearchParams();
  const page = Math.max(1, +sp.get("p") || 1);
  const { admin } = useAuth();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const { data, error, loading, reload } = useData(async () => sb
    ? q(sb.from("commanders").select("*", { count: "exact" }).order("start_month").range((page - 1) * SIZE, page * SIZE - 1))
    : { data: [], count: 0 }, [page]);

  const ph = "mx-auto h-[190px] w-[150px] rounded-[14px] max-[700px]:h-32 max-[700px]:w-[100px]";
  return (
    <>
      <PageHero title="ทำเนียบผู้บังคับบัญชา" crumb="เกี่ยวกับหน่วย" />
      <section className="band"><div className="wrap">
        <NotConfigured />
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <p className="sub mt-0">รายนามผู้บังคับกองร้อยตำรวจตระเวนชายแดนที่ 335</p>
          {admin && <button className="btn" onClick={() => setModal({ t: "edit" })}>+ เพิ่มรายนาม</button>}
        </div>
        {loading ? <Loading /> : error ? <ErrorBox error={error} /> : (
          <div className="card overflow-hidden">
            {data.data.map((c, i) => (
              <div key={c.id} className="grid grid-cols-[40px_100px_minmax(0,1fr)] items-center gap-3 border-t border-line p-3.5 first:border-t-0 odd:bg-[#f7f5fc] min-[701px]:grid-cols-[70px_200px_minmax(0,1fr)_auto] min-[701px]:gap-5 min-[701px]:px-6 min-[701px]:py-[18px]">
                <span className="text-center text-xl font-semibold text-p2 min-[701px]:text-[28px]">{(page - 1) * SIZE + i + 1}</span>
                <span>{c.photo_path
                  ? <img src={fileUrl(c.photo_path)} alt="" loading="lazy" className={`${ph} object-cover`} />
                  : <img src={asset("no-image.png")} alt="ไม่มีรูปภาพ" className={`${ph} noph`} />}</span>
                <span className="flex flex-col items-start gap-2.5">
                  <b className="text-base font-semibold min-[701px]:text-xl">{cmdName(c)}</b>
                  <span className="text-mute">ดำรงตำแหน่ง พ.ศ.{thYear(c.start_month)} - {c.end_month ? `พ.ศ.${thYear(c.end_month)}` : "ปัจจุบัน"}</span>
                  {!c.end_month && <span className="rounded-full bg-gold px-2.5 py-px text-[13px] text-[#2b2300]">ปัจจุบัน</span>}
                </span>
                {admin && <span className="col-start-2 col-end-[-1] flex gap-2 min-[701px]:col-auto">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal({ t: "edit", c })}>แก้ไข</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setModal({ t: "del", c })}>ลบ</button>
                </span>}
              </div>
            ))}
            {!data.data.length && <p className="empty">ยังไม่มีข้อมูล</p>}
          </div>
        )}
        {data && <Pager base="/commanders" page={page} total={data.count} size={SIZE} />}
      </div></section>
      {modal?.t === "edit" && <CommanderForm c={modal.c} onClose={() => setModal(null)} onDone={() => { toast("บันทึกแล้ว"); reload(); }} />}
      {modal?.t === "del" && <ConfirmDelete message={`ลบรายนาม ${cmdName(modal.c)}`} onClose={() => setModal(null)}
        onConfirm={async () => { await removeFiles([modal.c.photo_path]); await q(sb.from("commanders").delete().eq("id", modal.c.id)); }}
        onDone={() => { toast("ลบแล้ว"); reload(); }} />}
    </>
  );
}
