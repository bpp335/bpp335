import { createClient } from "@supabase/supabase-js";
import { SITE } from "../config.js";

// ตัดช่องว่าง, path ต่อท้าย (เช่น /rest/v1/) และ / ท้าย URL ออก — ใช้แค่ https://xxx.supabase.co
const URL_ = (import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/^(https?:\/\/[^/]+).*$/, "$1");
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

// null เมื่อยังไม่ได้ตั้งค่า — หน้าเว็บจะแสดงคำเตือนแทนการพัง
export const sb = URL_ && KEY ? createClient(URL_, KEY) : null;
export const BUCKET = SITE.bucket;

/** รอผลจาก Supabase แล้วโยน error ถ้ามี; คืน { data, count } เมื่อขอ count */
export async function q(promise) {
  const { data, error, count } = await promise;
  if (error) throw error;
  return count != null ? { data, count } : data;
}

export const fileUrl = (path) => (path && sb ? sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : "");

const IMG = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_TYPES = IMG;

/** ย่อรูปฝั่งเบราว์เซอร์ก่อนอัปโหลด (ด้านยาวไม่เกิน 1800px) */
async function shrink(file, max = 1800) {
  if (!IMG.includes(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (s === 1 && file.size < 1.5e6) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    const ctx = c.getContext("2d");
    // JPG ไม่มีความโปร่งใส — เติมพื้นขาวก่อน ไม่งั้นส่วนโปร่งใสของ PNG จะกลายเป็นสีดำ
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return new File([blob], "img.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** อัปโหลดไฟล์ไปที่ storage แล้วคืน path; kind = "image" | "pdf" */
export async function upload(folder, file, kind = "image") {
  const ok = kind === "pdf" ? file.type === "application/pdf" : IMG.includes(file.type);
  if (!ok) throw new Error(kind === "pdf" ? "อัปโหลดได้เฉพาะไฟล์ PDF" : "อัปโหลดได้เฉพาะรูป JPG, PNG, WEBP");
  const f = kind === "pdf" ? file : await shrink(file);
  if (f.size > 20 * 1024 * 1024) throw new Error("ไฟล์ใหญ่เกิน 20 MB");
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }[f.type];
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, f, { contentType: f.type, upsert: false });
  if (error) throw error;
  return path;
}

export async function removeFiles(paths) {
  const p = paths.filter(Boolean);
  if (p.length) await sb.storage.from(BUCKET).remove(p);
}

/** เพิ่มรูปหลายรูปให้ข่าว/อัลบั้ม */
export async function addPhotos(files, col, id, folder, start = 0) {
  const rows = [];
  let i = start;
  for (const f of files) {
    if (!f || !f.size) continue;
    rows.push({ [col]: id, path: await upload(folder, f), sort: i++ });
  }
  if (rows.length) await q(sb.from("photos").insert(rows));
}
