-- Codexa Fitur Argon 7: target harian + streak freeze.
-- Jalankan file ini di SQL Editor project Supabase Codexa.
-- Tidak ada tabel atau policy baru: kolom ditambahkan ke tabel yang
-- sudah ada, jadi RLS own-row yang sudah ada tetap berlaku.

-- Jumlah pelajaran selesai per hari, untuk menghitung target harian.
alter table public.activity_days
  add column if not exists lessons_done integer not null default 1;

-- Pengaturan target harian dan saldo freeze, satu baris per pengguna.
-- daily_goal: target pelajaran per hari (1-3, default 1).
-- streak_freezes: saldo freeze tersedia (0-2).
-- freeze_used_dates: tanggal yang sudah ditutup freeze.
-- freeze_milestone: kelipatan 7 tertinggi yang sudah memberi freeze.
alter table public.profiles
  add column if not exists daily_goal integer not null default 1,
  add column if not exists streak_freezes integer not null default 0,
  add column if not exists freeze_used_dates text[] not null default '{}',
  add column if not exists freeze_milestone integer not null default 0;
