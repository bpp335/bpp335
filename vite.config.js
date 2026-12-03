import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// โหมด demo (npm run build:demo): ใช้ข้อมูลจำลองแทน Supabase จริง สำหรับดูหน้าตา
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "demo" ? "./" : "/",
  resolve: mode === "demo"
    ? { alias: { "@supabase/supabase-js": fileURLToPath(new URL("./demo/mock-supabase.js", import.meta.url)) } }
    : {}
}));
