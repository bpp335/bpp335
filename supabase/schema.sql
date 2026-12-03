-- =====================================================================
--  เว็บไซต์กองร้อย ตชด.335  —  โครงสร้างฐานข้อมูล Supabase
--  วิธีใช้: Supabase Dashboard > SQL Editor > New query > วางทั้งไฟล์ > Run
--  รันซ้ำได้ (ใช้ if not exists / or replace)
-- =====================================================================

-- ---------- ผู้ดูแลระบบ ----------
-- เฉพาะ user ที่มีชื่ออยู่ในตารางนี้เท่านั้นที่เพิ่ม/แก้/ลบข้อมูลได้
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ---------- ข่าวประชาสัมพันธ์ ----------
create table if not exists public.news (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '',
  published_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------- อัลบั้มภาพกิจกรรม ----------
create table if not exists public.albums (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  taken_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------- รูปภาพ (ของข่าว หรือ ของอัลบั้ม) ----------
create table if not exists public.photos (
  id bigint generated always as identity primary key,
  news_id bigint references public.news(id) on delete cascade,
  album_id bigint references public.albums(id) on delete cascade,
  path text not null,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  constraint photos_one_parent check ((news_id is null) <> (album_id is null))
);
create index if not exists photos_news_idx on public.photos(news_id);
create index if not exists photos_album_idx on public.photos(album_id);

-- ---------- ทำเนียบผู้บังคับกองร้อย ----------
create table if not exists public.commanders (
  id bigint generated always as identity primary key,
  rank text not null,
  first_name text not null,
  last_name text not null,
  photo_path text,
  start_month date not null,          -- เก็บเป็นวันที่ 1 ของเดือน
  end_month date,                     -- null = ปัจจุบัน
  created_at timestamptz not null default now()
);

-- ---------- สายการบังคับบัญชา (แสดงหน้าแรก) ----------
create table if not exists public.leaders (
  id bigint generated always as identity primary key,
  name text not null,
  position text not null,
  photo_path text,
  sort int not null default 0
);

-- ---------- เอกสารเผยแพร่ (PDF) ----------
create table if not exists public.documents (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  category text not null check (category in ('เอกสารประชาสัมพันธ์','ประกวดราคาจัดซื้อจัดจ้าง','งบทดรอง')),
  file_path text not null,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security: ทุกคนอ่านได้ / แอดมินเท่านั้นที่เขียนได้ ----------
do $$
declare t text;
begin
  foreach t in array array['news','albums','photos','commanders','leaders','documents'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.admins enable row level security;
drop policy if exists "self read" on public.admins;
create policy "self read" on public.admins for select to authenticated using (user_id = auth.uid());

-- ---------- สิทธิ์ระดับตาราง (Supabase โปรเจกต์ใหม่ไม่ให้อัตโนมัติ) — RLS ด้านบนยังคุมว่าใครอ่าน/เขียนแถวไหนได้ ----------
grant usage on schema public to anon, authenticated;
grant select on public.news, public.albums, public.photos, public.commanders, public.leaders, public.documents to anon, authenticated;
grant insert, update, delete on public.news, public.albums, public.photos, public.commanders, public.leaders, public.documents to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Storage: bucket "media" (อ่านได้สาธารณะ อัปโหลด/ลบเฉพาะแอดมิน) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 20971520,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------- ข้อมูลตั้งต้น: สายการบังคับบัญชา (จากเว็บเดิม ปี 2566 — โปรดอัปเดตให้เป็นปัจจุบัน) ----------
insert into public.leaders (name, position, sort)
select * from (values
  ('พล.ต.ท.ณัฐ สิงห์อุดม', 'ผบช.ตชด.', 1),
  ('พล.ต.ต.ประกอบ พลเตชา', 'ผบก.ตชด.ภาค 3', 2),
  ('พ.ต.อ.ผดุงเกียรติ ปัณฑรนนทกะ', 'ผกก.ตชด.33', 3)
) v(name, position, sort)
where not exists (select 1 from public.leaders);

-- =====================================================================
--  หลังรันไฟล์นี้: สร้างบัญชีแอดมิน
--  1) Authentication > Users > Add user (ใส่อีเมล/รหัสผ่าน, ติ๊ก Auto Confirm)
--  2) รันคำสั่งนี้ (เปลี่ยนอีเมล):
--     insert into public.admins (user_id, note)
--     select id, 'ผู้ดูแลเว็บ' from auth.users where email = 'admin@example.com';
-- =====================================================================
