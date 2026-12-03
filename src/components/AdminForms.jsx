import { sb, q, upload, removeFiles, addPhotos, fileUrl } from "../lib/supabase.js";
import { today } from "../lib/format.js";
import { CONTENT } from "../content.js";
import { Field, FormModal, PhotoInput } from "./ui.jsx";

/* ---------- ข่าว ---------- */
export function NewsForm({ news, onClose, onDone }) {
  return (
    <FormModal title={news ? "แก้ไขข่าว" : "เพิ่มข่าวประชาสัมพันธ์"} onClose={onClose} onDone={onDone}
      onSubmit={async (f) => {
        const row = { title: f.get("title").trim(), body: f.get("body"), published_on: f.get("date") };
        let id = news?.id;
        if (news) await q(sb.from("news").update(row).eq("id", id));
        else id = (await q(sb.from("news").insert(row).select("id")))[0].id;
        await addPhotos(f.getAll("files"), "news_id", id, "news", news?.photos?.length || 0);
        return id;
      }}>
      <Field label="หัวข้อข่าว"><input name="title" required maxLength={200} defaultValue={news?.title} /></Field>
      <Field label="วันที่ข่าว"><input name="date" type="date" required defaultValue={news?.published_on || today()} /></Field>
      <Field label="เนื้อหา"><textarea name="body" required defaultValue={news?.body} /></Field>
      <PhotoInput required={!news} />
      {news && <p className="text-[13.5px] text-mute">รูปใหม่จะต่อท้ายรูปเดิม</p>}
    </FormModal>
  );
}

/* ---------- อัลบั้มภาพกิจกรรม ---------- */
export function AlbumForm({ onClose, onDone }) {
  return (
    <FormModal title="เพิ่มอัลบั้มภาพกิจกรรม" onClose={onClose} onDone={onDone}
      onSubmit={async (f) => {
        const [a] = await q(sb.from("albums").insert({ title: f.get("title").trim(), taken_on: f.get("date") }).select("id"));
        await addPhotos(f.getAll("files"), "album_id", a.id, "activity");
      }}>
      <Field label="ชื่ออัลบั้ม"><input name="title" required maxLength={200} /></Field>
      <Field label="วันที่จัดกิจกรรม"><input name="date" type="date" required defaultValue={today()} /></Field>
      <PhotoInput />
    </FormModal>
  );
}

export function AlbumMoreForm({ album, onClose, onDone }) {
  return (
    <FormModal title="เพิ่มรูปในอัลบั้ม" onClose={onClose} onDone={onDone}
      onSubmit={(f) => addPhotos(f.getAll("files"), "album_id", album.id, "activity", album.photos.length)}>
      <PhotoInput />
    </FormModal>
  );
}

/* ---------- ทำเนียบผู้บังคับบัญชา ---------- */
const RANKS = ["ร.ต.อ.", "พ.ต.ต.", "พ.ต.ท.", "พ.ต.อ."];
export function CommanderForm({ c, onClose, onDone }) {
  const m = (d) => (d ? d.slice(0, 7) : "");
  return (
    <FormModal title={c ? "แก้ไขรายนามผู้บังคับบัญชา" : "เพิ่มรายนามผู้บังคับบัญชา"} onClose={onClose} onDone={onDone}
      onSubmit={async (f) => {
        const now = f.get("now") === "on", end = f.get("end");
        if (!now && !end) throw new Error("ระบุเดือนสิ้นสุด หรือติ๊ก ‘ปัจจุบัน’");
        const row = {
          rank: f.get("rank").trim(), first_name: f.get("first_name").trim(), last_name: f.get("last_name").trim(),
          start_month: f.get("start") + "-01", end_month: now ? null : end + "-01"
        };
        const ph = f.get("photo");
        if (ph && ph.size) { row.photo_path = await upload("commander", ph); if (c?.photo_path) await removeFiles([c.photo_path]); }
        if (c) await q(sb.from("commanders").update(row).eq("id", c.id));
        else await q(sb.from("commanders").insert(row));
      }}>
      <div className="grid gap-3 min-[601px]:grid-cols-2">
        <Field label="ยศ">
          <input name="rank" list="ranks" required defaultValue={c?.rank} />
          <datalist id="ranks">{RANKS.map((r) => <option key={r} value={r} />)}</datalist>
        </Field>
        <Field label="ชื่อ"><input name="first_name" required defaultValue={c?.first_name} /></Field>
      </div>
      <Field label="นามสกุล"><input name="last_name" required defaultValue={c?.last_name} /></Field>
      <div className="grid gap-3 min-[601px]:grid-cols-2">
        <Field label="เริ่มดำรงตำแหน่ง (เดือน/ปี)"><input name="start" type="month" required defaultValue={m(c?.start_month)} /></Field>
        <div>
          <Field label="สิ้นสุด (เดือน/ปี)"><input name="end" type="month" defaultValue={m(c?.end_month)} /></Field>
          <label className="-mt-2 flex items-center gap-2"><input type="checkbox" name="now" defaultChecked={!!c && !c.end_month} /> ปัจจุบัน</label>
        </div>
      </div>
      <PhotoInput name="photo" multiple={false} required={false} existing={c?.photo_path ? fileUrl(c.photo_path) : null} />
      {c && <p className="text-[13.5px] text-mute">เว้นว่างถ้าไม่เปลี่ยนรูป</p>}
    </FormModal>
  );
}

/* ---------- ผู้บังคับบัญชาหน้าแรก ---------- */
export function LeaderForm({ l, count, onClose, onDone }) {
  return (
    <FormModal title={l ? "แก้ไขผู้บังคับบัญชา" : "เพิ่มผู้บังคับบัญชา (หน้าแรก)"} onClose={onClose} onDone={onDone}
      onSubmit={async (f) => {
        const row = { name: f.get("name").trim(), position: f.get("position").trim(), sort: +f.get("sort") || 0 };
        const ph = f.get("photo");
        if (ph && ph.size) { row.photo_path = await upload("leaders", ph); if (l?.photo_path) await removeFiles([l.photo_path]); }
        if (l) await q(sb.from("leaders").update(row).eq("id", l.id));
        else await q(sb.from("leaders").insert(row));
      }}>
      <Field label="ยศ ชื่อ นามสกุล"><input name="name" required defaultValue={l?.name} placeholder="เช่น พ.ต.อ.สมชาย ใจดี" /></Field>
      <div className="grid gap-3 min-[601px]:grid-cols-2">
        <Field label="ตำแหน่ง"><input name="position" required defaultValue={l?.position} placeholder="เช่น ผกก.ตชด.33" /></Field>
        <Field label="ลำดับการแสดง"><input name="sort" type="number" min="0" defaultValue={l?.sort ?? count + 1} /></Field>
      </div>
      <PhotoInput name="photo" multiple={false} required={false} existing={l?.photo_path ? fileUrl(l.photo_path) : null} />
    </FormModal>
  );
}

/* ---------- เอกสาร ---------- */
export function DocForm({ onClose, onDone }) {
  return (
    <FormModal title="อัปโหลดเอกสาร" onClose={onClose} onDone={onDone}
      onSubmit={async (f) => {
        const path = await upload("documents", f.get("file"), "pdf");
        await q(sb.from("documents").insert({ title: f.get("title").trim(), category: f.get("category"), file_path: path }));
      }}>
      <Field label="ชื่อเอกสาร"><input name="title" required maxLength={200} /></Field>
      <Field label="ประเภทเอกสาร">
        <select name="category" required defaultValue="">
          <option value="">— เลือกประเภท —</option>
          {CONTENT.docCategories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="ไฟล์ PDF" hint="เฉพาะ .pdf ไม่เกิน 20 MB"><input type="file" name="file" accept="application/pdf" required /></Field>
    </FormModal>
  );
}
