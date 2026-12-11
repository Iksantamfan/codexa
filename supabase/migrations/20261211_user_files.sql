-- Codexa Phase 3: file workspace pengguna.
-- Satu baris per file per pengguna. Nama file unik per pengguna.

create table if not exists public.user_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  language text not null,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

-- Row Level Security: pengguna hanya bisa mengakses filenya sendiri.
alter table public.user_files enable row level security;

create policy "Pengguna membaca file sendiri"
  on public.user_files for select
  using (auth.uid() = user_id);

create policy "Pengguna menulis file sendiri"
  on public.user_files for insert
  with check (auth.uid() = user_id);

create policy "Pengguna mengubah file sendiri"
  on public.user_files for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Pengguna menghapus file sendiri"
  on public.user_files for delete
  using (auth.uid() = user_id);
