-- Codexa Fitur Opus no 4: Portofolio Otomatis.
-- Jalankan file ini di SQL Editor project Supabase Codexa.
-- Satu baris per pengguna (primary key user_id), slug unik untuk tautan
-- publik. Halaman publik hanya membaca baris yang diterbitkan; pemilik
-- tetap bisa membaca barisnya sendiri walau disembunyikan.
-- Aplikasi tetap jalan tanpa migrasi ini: halaman publik menampilkan
-- "tidak ditemukan" dan editor menjelaskan penerbitan belum bisa dilakukan.

-- Portofolio publik per pengguna: nama tampil, bio, tema, karya pilihan,
-- dan statistik saat terakhir diterbitkan.
create table if not exists public.portfolios (
  user_id uuid primary key references auth.users (id) on delete cascade,
  slug text not null unique,
  display_name text not null,
  bio text not null default '',
  theme text not null default 'ungu',
  works jsonb not null default '[]'::jsonb,
  stats jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Row Level Security: siapa saja membaca portofolio yang diterbitkan,
-- pemilik mengelola barisnya sendiri.
alter table public.portfolios enable row level security;

create policy "Siapa saja membaca portofolio yang diterbitkan"
  on public.portfolios for select
  using (published = true);

create policy "Pengguna membaca portofolio sendiri"
  on public.portfolios for select
  using (auth.uid() = user_id);

create policy "Pengguna menerbitkan portofolio sendiri"
  on public.portfolios for insert
  with check (auth.uid() = user_id);

create policy "Pengguna mengubah portofolio sendiri"
  on public.portfolios for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Pengguna menghapus portofolio sendiri"
  on public.portfolios for delete
  using (auth.uid() = user_id);
