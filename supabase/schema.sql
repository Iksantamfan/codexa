-- Codexa Phase 1: skema database Supabase.
-- Jalankan file ini di SQL Editor project Supabase Codexa SETELAH project dibuat.
-- Project Supabase Codexa BELUM dibuat: akun Iksan sudah mencapai batas 2 project
-- gratis. Buat project baru setelah upgrade ke Pro atau setelah pause salah satu
-- project gratis, lalu jalankan skema ini.

-- Profil pengguna, satu baris per pengguna auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  -- Fitur Argon 7: target harian + streak freeze.
  daily_goal integer not null default 1,
  streak_freezes integer not null default 0,
  freeze_used_dates text[] not null default '{}',
  freeze_milestone integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Progres pelajaran per pengguna. Kunci unik mencegah duplikat.
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, path_id, lesson_id)
);

-- Hari aktif belajar per pengguna, dipakai untuk streak.
create table if not exists public.activity_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  -- Fitur Argon 7: jumlah pelajaran selesai hari itu, untuk target harian.
  lessons_done integer not null default 1,
  unique (user_id, day)
);

-- Row Level Security: pengguna hanya bisa mengakses datanya sendiri.
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.activity_days enable row level security;

create policy "Pengguna membaca profil sendiri"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Pengguna mengubah profil sendiri"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Pengguna membaca progres sendiri"
  on public.lesson_progress for select
  using (auth.uid() = user_id);

create policy "Pengguna menulis progres sendiri"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Pengguna menghapus progres sendiri"
  on public.lesson_progress for delete
  using (auth.uid() = user_id);

create policy "Pengguna membaca hari aktif sendiri"
  on public.activity_days for select
  using (auth.uid() = user_id);

create policy "Pengguna menulis hari aktif sendiri"
  on public.activity_days for insert
  with check (auth.uid() = user_id);

-- Profil dibuat otomatis saat pengguna mendaftar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
