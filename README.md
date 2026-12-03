# เว็บไซต์กองร้อย ตชด.335 — React + Tailwind + Supabase

เว็บไซต์กองร้อยตำรวจตระเวนชายแดนที่ 335 พัฒนาด้วย **React 18 + Vite + Tailwind CSS** เก็บข้อมูลใน **Supabase** (ฐานข้อมูล ระบบล็อกอิน และที่เก็บไฟล์) และ deploy บน **Vercel** จาก **GitHub**

## หน้าเว็บ
| URL | หน้า |
|---|---|
| `/` | หน้าแรก (สไลด์ภาพเด่น ผู้บังคับบัญชา ข่าว 10 ข่าวล่าสุด ภาพกิจกรรม 10 อัลบั้มล่าสุด) |
| `/news`, `/news/:id` | ข่าวประชาสัมพันธ์ |
| `/activities`, `/activity/:id` | ภาพกิจกรรม |
| `/commanders` | ทำเนียบผู้บังคับบัญชา |
| `/documents` | เอกสารเผยแพร่ (PDF) |
| `/history`, `/vision`, `/schools` | ประวัติ / วิสัยทัศน์ พันธกิจ / โรงเรียน ตชด. |
| `/login` | เข้าสู่ระบบเจ้าหน้าที่ (ไอคอนกุญแจท้ายเมนู) |

## โครงสร้างโปรเจกต์
```
src/
  config.js            ★ ชื่อหน่วย ที่อยู่ เบอร์โทร อีเมล Facebook
  content.js           เนื้อหาคงที่: ประวัติ วิสัยทัศน์ พันธกิจ โรงเรียน ตชด.
  main.jsx             เส้นทางหน้าเว็บ (react-router)
  index.css            Tailwind + ดีไซน์สไลด์หน้าแรก
  lib/                 supabase.js (เชื่อมต่อ/อัปโหลด), auth.jsx, useData.js, format.js
  components/          Layout (ส่วนหัว เมนู ส่วนท้าย), HeroSlider, Cards, AdminForms, ui
  pages/               หน้าเว็บแต่ละหน้า
public/                โลโก้และรูปภาพ
supabase/schema.sql    ตาราง สิทธิ์ (RLS) ที่เก็บไฟล์
demo/                  ข้อมูลจำลองสำหรับ npm run build:demo (ไม่ถูกใช้ในเว็บจริง)
```

## ติดตั้ง

### 1) Supabase
1. สร้างโปรเจกต์ใหม่ที่ https://supabase.com (เลือก region Singapore)
2. เข้าเมนู **SQL Editor** วางเนื้อหาทั้งไฟล์ `supabase/schema.sql` แล้วกด **Run**
3. เข้าเมนู **Authentication > Sign In / Providers** แล้วปิด *Allow new users to sign up*
4. เข้าเมนู **Authentication > Users > Add user** ใส่อีเมลกับรหัสผ่านของแอดมิน (ติ๊ก Auto Confirm User) จากนั้นรันคำสั่งนี้
   ```sql
   insert into public.admins (user_id, note)
   select id, 'ผู้ดูแลเว็บ' from auth.users where email = 'อีเมลแอดมิน';
   ```
5. เข้าเมนู **Project Settings > API** แล้วคัดลอก *Project URL* กับ *anon public key*

### 2) Vercel
1. ที่ Vercel กด **Add New > Project** แล้วเลือก repo นี้ ระบบจะตั้ง Framework เป็น **Vite** ให้อัตโนมัติ (Build: `npm run build`, Output: `dist`)
2. ใส่ **Environment Variables** ดังนี้
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon public key
3. กด Deploy จากนั้นทุกครั้งที่ push ขึ้น GitHub เว็บจะอัปเดตเอง

> anon key เปิดเผยได้ เพราะสิทธิ์การแก้ไขคุมด้วย RLS ในฐานข้อมูลอยู่แล้ว **ห้ามใส่ service_role key ในโปรเจกต์นี้เด็ดขาด**

### 3) รันในเครื่อง (ถ้าต้องการ)
```bash
npm install
cp .env.example .env.local   # ใส่ค่า Supabase
npm run dev                  # เปิด http://localhost:5173
npm run build:demo           # สร้างหน้าตัวอย่างด้วยข้อมูลจำลอง (ไม่ต้องมี Supabase) ไว้ใน dist-demo/
```

## การใช้งานแอดมิน
- กดไอคอนกุญแจท้ายเมนูเพื่อเข้าสู่ระบบ เมื่อล็อกอินแล้วจะมีแถบสีเหลืองขึ้น และมีปุ่มเพิ่ม แก้ไข และลบอยู่ในแต่ละหน้า
- ระบบย่อรูปให้อัตโนมัติ (ด้านยาวไม่เกิน 1800px) เอกสารอัปโหลดได้เฉพาะ PDF ไม่เกิน 20 MB
- **ผู้บังคับบัญชาหน้าแรก** ตั้งต้นด้วยรายชื่อจากเว็บเดิม (ปี 2566) ให้แก้เป็นรายชื่อปัจจุบันที่หน้าแรก ส่วนการ์ด ผบ.ร้อย ดึงมาจากทำเนียบเอง (คนที่ติ๊ก "ปัจจุบัน")
- **สไลด์หน้าแรก** มีสไลด์ชื่อหน่วย สไลด์ภาพกิจกรรม และข่าวล่าสุด 4 ข่าวที่มีรูป (อัปเดตเองเมื่อเพิ่มข่าว)

## ความปลอดภัย
- เพิ่ม แก้ไข หรือลบได้เฉพาะบัญชีที่อยู่ในตาราง `admins` โดยตรวจสิทธิ์ที่ฐานข้อมูล (RLS)
- ไม่มี SQL Injection เพราะใช้ Supabase API · React escape ข้อความทุกจุดให้อัตโนมัติ
- ไฟล์ที่อัปโหลดถูกตั้งชื่อใหม่ และจำกัดชนิดไว้ที่ JPG/PNG/WEBP/PDF
