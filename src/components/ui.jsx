import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { sb, IMAGE_TYPES } from "../lib/supabase.js";

/* ---------- Toast ---------- */
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState("");
  const timer = useRef();
  const toast = useCallback((m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 2800); }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div role="status" aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[99] -translate-x-1/2 rounded-full bg-deep px-5 py-2.5 text-[15px] text-white transition-opacity ${msg ? "opacity-100" : "opacity-0"}`}>
        {msg}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/* ---------- หัวหน้าเพจ (หน้าย่อย) ---------- */
export function PageHero({ title, crumb }) {
  return (
    <section className="bg-gradient-to-r from-deep to-p2 text-white">
      <div className="wrap py-[clamp(28px,4vw,48px)]">
        <div className="mb-1.5 text-sm text-[#ddd6f0]"><Link to="/" className="hover:underline">หน้าแรก</Link> › {crumb || title}</div>
        <h1 className="text-[clamp(28px,4vw,42px)] font-extrabold">{title}</h1>
      </div>
    </section>
  );
}

export function NotConfigured() {
  if (sb) return null;
  return <div className="notice">ยังไม่ได้เชื่อมต่อฐานข้อมูล — ตั้งค่า <b>VITE_SUPABASE_URL</b> และ <b>VITE_SUPABASE_ANON_KEY</b> (ดู README.md)</div>;
}

export const Loading = () => <p className="empty">กำลังโหลด…</p>;
export const ErrorBox = ({ error }) => <div className="notice">โหลดข้อมูลไม่สำเร็จ: {error?.message || String(error)}</div>;

/* ---------- เลขหน้า ---------- */
export function Pager({ base, page, total, size }) {
  const n = Math.ceil((total || 0) / size);
  if (n <= 1) return null;
  const cls = "grid h-[42px] min-w-[42px] place-items-center rounded-xl border border-line px-3";
  return (
    <nav className="mt-6 flex flex-wrap justify-center gap-1.5" aria-label="เลขหน้า">
      {Array.from({ length: n }, (_, i) => i + 1).map((i) =>
        i === page
          ? <span key={i} className={`${cls} border-p bg-p text-white`} aria-current="page">{i}</span>
          : <Link key={i} to={`${base}?p=${i}`} className={`${cls} bg-white hover:bg-soft`}>{i}</Link>)}
    </nav>
  );
}

/* ---------- Modal + ฟอร์ม ---------- */
export function Modal({ title, onClose, children, wide = true }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.open && d.close(); }, []);
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}
      className={`rounded-[20px] p-0 text-ink shadow-2xl ${wide ? "w-[min(680px,calc(100%-24px))]" : "w-[min(460px,calc(100%-24px))]"}`}>
      <div className="max-h-[88vh] overflow-auto px-6 pb-6 pt-5">
        <button type="button" onClick={onClose} aria-label="ปิด" className="float-right -mr-1.5 -mt-1.5 ml-2 h-11 w-11 rounded-full border border-line bg-white text-2xl">×</button>
        <h3 className="mb-4 text-[22px] font-bold">{title}</h3>
        {children}
      </div>
    </dialog>
  );
}

/** ฟอร์มใน modal: onSubmit(FormData) — แสดง error ในฟอร์ม และปิดเมื่อสำเร็จ */
export function FormModal({ title, submitLabel = "บันทึก", onClose, onSubmit, onDone, children, danger }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { setErr("กรุณากรอกข้อมูลให้ครบ"); form.reportValidity(); return; }
    setErr(""); setBusy(true);
    try { const r = await onSubmit(new FormData(form)); onClose(); onDone?.(r); }
    catch (x) { setErr("ไม่สำเร็จ: " + (x.message || x)); }
    finally { setBusy(false); }
  }
  return (
    <Modal title={title} onClose={onClose} wide={!danger}>
      <form noValidate onSubmit={submit}>
        {children}
        <p className="min-h-[1.2em] text-[14.5px] text-[#a3161c]" aria-live="polite">{err}</p>
        <div className="flex flex-wrap gap-2.5">
          <button className={`btn ${danger ? "bg-[#a3161c]" : ""}`} type="submit" disabled={busy}>{busy ? "กำลังบันทึก…" : submitLabel}</button>
          <button className="btn btn-ghost" type="button" onClick={onClose}>ยกเลิก</button>
        </div>
      </form>
    </Modal>
  );
}

export const ConfirmDelete = ({ message, onClose, onConfirm, onDone }) => (
  <FormModal title="ยืนยันการลบ" submitLabel="ลบ" danger onClose={onClose} onSubmit={onConfirm} onDone={onDone}>
    <p>{message}</p><p className="text-[13.5px] text-mute">ลบแล้วกู้คืนไม่ได้</p>
  </FormModal>
);

export function Field({ label, hint, children }) {
  return (
    <label className="mb-3.5 flex flex-col gap-1.5">
      <span className="text-[15px] font-medium">{label}</span>
      {children}
      {hint && <span className="text-[13.5px] text-mute">{hint}</span>}
    </label>
  );
}

/** เลือกรูป + แสดงตัวอย่าง */
export function PhotoInput({ name = "files", multiple = true, required = true, existing }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => () => urls.forEach(URL.revokeObjectURL), [urls]);
  return (
    <Field label={multiple ? "รูปภาพ (เลือกได้หลายรูป)" : "รูปถ่าย"} hint="JPG / PNG / WEBP · ระบบย่อรูปให้อัตโนมัติ">
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp" multiple={multiple} required={required}
        onChange={(e) => setUrls([...e.target.files].filter((f) => IMAGE_TYPES.includes(f.type)).slice(0, 30).map((f) => URL.createObjectURL(f)))} />
      <div className="flex flex-wrap gap-2">
        {(urls.length ? urls : existing ? [existing] : []).map((u) => <img key={u} src={u} alt="" className="h-16 w-[84px] rounded-lg object-cover" />)}
      </div>
    </Field>
  );
}

/* ---------- แกลเลอรี + lightbox ---------- */
export function Gallery({ urls }) {
  const [i, setI] = useState(-1);
  const ref = useRef();
  useEffect(() => { const d = ref.current; if (!d) return; if (i >= 0 && !d.open) d.showModal(); if (i < 0 && d.open) d.close(); }, [i]);
  if (!urls.length) return null;
  const go = (k) => setI((x) => (x + k + urls.length) % urls.length);
  return (
    <>
      <div className="my-4 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
        {urls.map((u, k) => (
          <button key={u + k} type="button" onClick={() => setI(k)} aria-label={`ดูรูปที่ ${k + 1}`}
            className="group aspect-[4/3] cursor-zoom-in overflow-hidden rounded-xl bg-soft p-0">
            <img src={u} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          </button>
        ))}
      </div>
      <dialog ref={ref} onClose={() => setI(-1)} onClick={(e) => e.target === ref.current && setI(-1)}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
        className="max-h-[96vh] max-w-[96vw] overflow-visible bg-transparent p-0">
        {i >= 0 && <>
          <button type="button" onClick={() => setI(-1)} aria-label="ปิด" className="absolute -right-3.5 -top-3.5 h-11 w-11 rounded-full border border-line bg-white text-2xl">×</button>
          <img src={urls[i]} alt="" className="block max-h-[82vh] max-w-[92vw] rounded-xl" />
          <div className="mt-2.5 flex items-center justify-center gap-4 text-white">
            <button type="button" onClick={() => go(-1)} aria-label="ก่อนหน้า" className="h-[46px] w-[46px] rounded-full bg-white/85 text-2xl text-ink">‹</button>
            <span>{i + 1} / {urls.length}</span>
            <button type="button" onClick={() => go(1)} aria-label="ถัดไป" className="h-[46px] w-[46px] rounded-full bg-white/85 text-2xl text-ink">›</button>
          </div>
        </>}
      </dialog>
    </>
  );
}
