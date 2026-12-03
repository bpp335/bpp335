import { asset } from "../lib/asset.js";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { SITE } from "../config.js";
import { sb } from "../lib/supabase.js";
import { useAuth } from "../lib/auth.jsx";
import { useToast } from "./ui.jsx";

const ABOUT = [
  ["/history", "ประวัติความเป็นมา"],
  ["/vision", "วิสัยทัศน์ / พันธกิจ"],
  ["/commanders", "ทำเนียบผู้บังคับบัญชา"],
  ["/schools", "โรงเรียน ตชด."]
];
const MAIN = [["/news", "ข่าวประชาสัมพันธ์"], ["/activities", "ภาพกิจกรรม"], ["/documents", "เอกสารเผยแพร่"]];
const navCls = ({ isActive }) =>
  `block rounded-[10px] px-3 py-2.5 text-[15.5px] font-normal hover:bg-soft hover:text-p2 ${isActive ? "bg-soft text-p2" : ""}`;

const KeyIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2.5 2.5" />
  </svg>
);

function Header() {
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const { user } = useAuth();
  const loc = useLocation();
  useEffect(() => { setOpen(false); setDd(false); }, [loc.pathname]);
  const aboutActive = ABOUT.some(([p]) => loc.pathname === p);

  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-maroon bg-white shadow-[0_4px_18px_#3b2a6b12]">
      <div className="wrap relative flex items-center gap-4 py-2">
        <Link to="/" className="mr-auto flex items-center gap-3" aria-label="หน้าแรก">
          <img src={asset("logo.png")} alt="" width="52" height="56" className="h-auto w-[52px] flex-none" />
          <span>
            <b className="block text-[19px] font-extrabold leading-tight">{SITE.unitShort}</b>
            <small className="hidden text-[13px] text-mute sm:block">{SITE.unitFull}</small>
          </span>
        </Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="nav" aria-label="เปิดเมนู"
          className="h-11 w-11 rounded-[10px] border border-line text-[22px] min-[901px]:hidden">☰</button>
        <nav id="nav" className={`${open ? "block" : "hidden"} absolute left-0 right-0 top-full max-h-[80vh] overflow-auto border-b border-line bg-white px-4 pb-4 pt-2 min-[901px]:static min-[901px]:block min-[901px]:max-h-none min-[901px]:overflow-visible min-[901px]:border-0 min-[901px]:p-0`}>
          <ul className="flex flex-col gap-0.5 min-[901px]:flex-row min-[901px]:items-center">
            <li><NavLink to="/" end className={navCls}>หน้าแรก</NavLink></li>
            <li className="group relative" onMouseLeave={() => setDd(false)}>
              <button type="button" onClick={() => setDd((x) => !x)} onMouseEnter={() => setDd(true)} aria-expanded={dd}
                className={`block w-full rounded-[10px] px-3 py-2.5 text-left text-[15.5px] hover:bg-soft hover:text-p2 ${aboutActive ? "bg-soft text-p2" : ""}`}>
                เกี่ยวกับหน่วย ▾
              </button>
              <ul className={`${dd ? "block" : "hidden"} pl-3.5 min-[901px]:absolute min-[901px]:left-0 min-[901px]:top-full min-[901px]:z-40 min-[901px]:min-w-[230px] min-[901px]:rounded-[14px] min-[901px]:border min-[901px]:border-line min-[901px]:bg-white min-[901px]:p-1.5 min-[901px]:shadow-card`}>
                {ABOUT.map(([p, t]) => <li key={p}><NavLink to={p} className={navCls}>{t}</NavLink></li>)}
              </ul>
            </li>
            {MAIN.map(([p, t]) => <li key={p}><NavLink to={p} className={navCls}>{t}</NavLink></li>)}
            {!user && (
              <li>
                <NavLink to="/login" className={(s) => `${navCls(s)} flex items-center gap-2`} title="เข้าสู่ระบบเจ้าหน้าที่" aria-label="เข้าสู่ระบบเจ้าหน้าที่">
                  <KeyIcon /><span className="min-[901px]:hidden">เข้าสู่ระบบเจ้าหน้าที่</span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

function AdminBar() {
  const { user, admin, refresh } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  if (!user) return null;
  return (
    <div className="bg-gold text-[14.5px] text-[#2b2300]">
      <div className="wrap flex items-center justify-between gap-2.5 py-1.5">
        <span>โหมดผู้ดูแลระบบ · <b>{user.email}</b>{!admin && " (ไม่มีสิทธิ์แก้ไข)"}</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await sb.auth.signOut(); await refresh(); toast("ออกจากระบบแล้ว"); nav("/"); }}>
          ออกจากระบบ
        </button>
      </div>
    </div>
  );
}

function Footer() {
  const c = SITE.contact;
  return (
    <footer id="contact" className="bg-deep text-[15px] text-[#ddd6f0]">
      <div className="wrap grid gap-6 py-9 min-[1001px]:grid-cols-[1.2fr_1fr_.8fr]">
        <div className="flex items-start gap-3">
          <img src={asset("logo.png")} alt="" width="60" height="64" />
          <div><b className="block text-lg text-white">{SITE.unitFull}</b><small className="block text-[#cfc8e6]">{SITE.parent}</small></div>
        </div>
        <dl>
          <dt className="font-medium text-white">ที่ตั้ง</dt><dd className="mb-2">{c.address}</dd>
          <dt className="font-medium text-white">โทรศัพท์</dt><dd className="mb-2">{c.phone}</dd>
          {c.email && <><dt className="font-medium text-white">อีเมล</dt><dd className="mb-2">{c.email}</dd></>}
          {c.facebook && <><dt className="font-medium text-white">Facebook</dt><dd className="mb-2"><a href={c.facebook} target="_blank" rel="noopener noreferrer" className="underline">เพจของหน่วย</a></dd></>}
          <dt className="font-medium text-white">เวลาราชการ</dt><dd>{c.hours}</dd>
        </dl>
        <div>
          <b className="text-white">ลิงก์</b>
          <ul className="mt-2 leading-loose">
            {[...MAIN, ["/schools", "โรงเรียน ตชด."]].map(([p, t]) => <li key={p}><Link to={p} className="hover:underline">{t}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="wrap border-t border-white/10 py-3.5 text-[13.5px] text-[#cfc8e6]">© {new Date().getFullYear() + 543} {SITE.unitFull}</div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <Header />
      <AdminBar />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}
