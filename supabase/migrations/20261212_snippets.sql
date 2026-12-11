-- Codexa Fitur round-3 no 5: Brankas Snippet Pribadi.
-- Jalankan file ini di SQL Editor project Supabase Codexa.
-- Tabel baru + 4 RLS own-row, pola sama seperti user_files.
-- Aplikasi tetap jalan tanpa migrasi ini: localStorage jadi sumber
-- kebenaran dan sinkronisasi gagal diam-diam sampai tabel ada.

-- Snippet pribadi per pengguna: nama, kategori, kode, catatan.
create table if not exists public.snippets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null,
  code text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Row Level Security: pengguna hanya bisa mengakses snippet sendiri.
alter table public.snippets enable row level security;

create policy "Pengguna membaca snippet sendiri"
  on public.snippets for select
  using (auth.uid() = user_id);

create policy "Pengguna menulis snippet sendiri"
  on public.snippets for insert
  with check (auth.uid() = user_id);

create policy "Pengguna mengubah snippet sendiri"
  on public.snippets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Pengguna menghapus snippet sendiri"
  on public.snippets for delete
  using (auth.uid() = user_id);
