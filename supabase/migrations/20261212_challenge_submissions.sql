-- Codexa Phase 4: hasil submit tantangan pengguna.
-- Satu baris per tantangan per pengguna, menyimpan hasil terakhir.

create table if not exists public.challenge_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id text not null,
  code text not null default '',
  passed boolean not null default false,
  passed_tests integer not null default 0,
  total_tests integer not null default 0,
  submitted_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

-- Row Level Security: pengguna hanya bisa mengakses hasilnya sendiri.
alter table public.challenge_submissions enable row level security;

create policy "Pengguna membaca hasil tantangannya sendiri"
  on public.challenge_submissions for select
  using (auth.uid() = user_id);

create policy "Pengguna menulis hasil tantangannya sendiri"
  on public.challenge_submissions for insert
  with check (auth.uid() = user_id);

create policy "Pengguna mengubah hasil tantangannya sendiri"
  on public.challenge_submissions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Pengguna menghapus hasil tantangannya sendiri"
  on public.challenge_submissions for delete
  using (auth.uid() = user_id);
