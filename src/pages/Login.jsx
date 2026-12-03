import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { sb } from "../lib/supabase.js";
import { useAuth } from "../lib/auth.jsx";
import { Field, NotConfigured, PageHero, useToast } from "../components/ui.jsx";

export default function Login() {
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErr("");
    if (!sb) return setErr("ยังไม่ได้ตั้งค่า Supabase");
    setBusy(true);
    const { error } = await sb.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
    setBusy(false);
    if (error) return setErr(/Invalid login/.test(error.message) ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง" : error.message);
    await refresh();
    toast("เข้าสู่ระบบแล้ว");
    nav("/");
  }

  return (
    <>
      <PageHero title="เข้าสู่ระบบเจ้าหน้าที่" />
      <section className="band"><div className="wrap">
        <NotConfigured />
        <form onSubmit={submit} className="card mx-auto max-w-[420px] p-7">
          <Field label="อีเมล"><input name="email" type="email" autoComplete="username" required /></Field>
          <Field label="รหัสผ่าน"><input name="password" type="password" autoComplete="current-password" required /></Field>
          <p className="min-h-[1.2em] text-[14.5px] text-[#a3161c]" aria-live="polite">{err}</p>
          <button className="btn w-full" type="submit" disabled={busy}>{busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}</button>
          <p className="mt-3 text-[13.5px] text-mute">สำหรับเจ้าหน้าที่ผู้ดูแลเว็บไซต์เท่านั้น</p>
        </form>
      </div></section>
    </>
  );
}
