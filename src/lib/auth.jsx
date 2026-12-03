import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { sb } from "./supabase.js";

const AuthCtx = createContext({ user: null, admin: false, ready: false, refresh: async () => {} });

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, admin: false, ready: false });

  const refresh = useCallback(async () => {
    if (!sb) return setState({ user: null, admin: false, ready: true });
    const { data } = await sb.auth.getSession();
    const user = data.session?.user || null;
    let admin = false;
    if (user) {
      // สิทธิ์แก้ไขจริงคุมด้วย RLS ในฐานข้อมูล ตรงนี้ใช้แค่ซ่อน/แสดงปุ่ม
      const { data: a } = await sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
      admin = !!a;
    }
    setState({ user, admin, ready: true });
  }, []);

  useEffect(() => {
    refresh();
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((ev) => {
      if (ev === "SIGNED_IN" || ev === "SIGNED_OUT") refresh();
    }) || { data: null };
    return () => data?.subscription?.unsubscribe?.();
  }, [refresh]);

  return <AuthCtx.Provider value={{ ...state, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
