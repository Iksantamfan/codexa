-- Codexa Fitur Opus no 5: Duel Kode 1 lawan 1.
-- Jalankan file ini di SQL Editor project Supabase Codexa sebelum push.
-- Satu baris per duel, kode undangan 6 karakter yang dibagikan ke lawan.
-- Duel memakai polling (baca ulang tiap 3 detik), bukan realtime.
-- Aplikasi tetap jalan tanpa migrasi ini: halaman duel menjelaskan
-- bahwa duel belum bisa dibuat, tidak ada crash.

-- Duel 1 lawan 1: host membuat duel, tamu gabung dengan kode.
create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  challenge_id text not null,
  host_id uuid not null references auth.users (id) on delete cascade,
  host_name text not null default '',
  guest_id uuid references auth.users (id) on delete cascade,
  guest_name text not null default '',
  status text not null default 'waiting',
  host_passed boolean not null default false,
  host_passed_tests integer not null default 0,
  host_passed_at timestamptz,
  guest_passed boolean not null default false,
  guest_passed_tests integer not null default 0,
  guest_passed_at timestamptz,
  winner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  started_at timestamptz
);

-- Row Level Security: duel hanya bisa dibaca pengguna yang masuk
-- (kode undangan adalah kuncinya, bukan rahasia), host dan tamu
-- mengelola baris duelnya sendiri.
alter table public.duels enable row level security;

create policy "Pengguna yang masuk membaca duel"
  on public.duels for select
  using (auth.role() = 'authenticated');

create policy "Pengguna membuat duel sebagai host"
  on public.duels for insert
  with check (auth.uid() = host_id);

create policy "Host dan tamu mengubah duelnya"
  on public.duels for update
  using (auth.uid() = host_id or auth.uid() = guest_id)
  with check (auth.uid() = host_id or auth.uid() = guest_id);

create policy "Host menghapus duelnya"
  on public.duels for delete
  using (auth.uid() = host_id);
