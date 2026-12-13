-- Codexa Grup A (13 Des 2026): perbaikan audit DeepSeek c2/c7.
-- JANGAN jalankan ke Supabase live tanpa persetujuan koordinator.
-- File ini HANYA menyiapkan perbaikan, tidak diterapkan otomatis.
--
-- Urutan eksekusi yang benar (schema.sql lama tidak mendokumentasikannya):
--   1. supabase/schema.sql (tabel + trigger handle_new_user pertama)
--   2. supabase/migrations/20261211_user_files.sql
--   3. supabase/migrations/20261212_*.sql (challenge_submissions,
--      daily_goal, duels, portfolios, snippets)
--   4. File ini (20261213_grup_a_rls_checks.sql)
-- File ini idempotent: aman dijalankan ulang (drop/if exists, on
-- conflict, dan blok DO dengan duplicate_object).

-- 1. RPC atomik untuk hitungan harian (dipakai lib/supabase/sync.ts).
-- Menggantikan pola baca-lalu-tulis di saveLessonRemote yang kalah
-- balapan antar tab/perangkat. Satu-satunya penulis adalah pemilik
-- baris (auth.uid), RLS tetap berlaku lewat security definer yang
-- membatasi user ke dirinya sendiri.
create or replace function public.increment_activity_day(p_day date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_count integer;
begin
  if v_user is null then
    raise exception 'harus masuk untuk menyimpan progres';
  end if;
  insert into public.activity_days (user_id, day, lessons_done)
  values (v_user, p_day, 1)
  on conflict (user_id, day)
  do update set lessons_done = public.activity_days.lessons_done + 1
  returning lessons_done into v_count;
  return v_count;
end;
$$;

grant execute on function public.increment_activity_day(date)
  to authenticated;

-- 2. Duels: SELECT hanya untuk host dan tamu duel itu (Kritikal 8).
-- Sebelumnya policy memakai auth.role() = 'authenticated' tanpa filter
-- baris, jadi semua pengguna login bisa membaca semua duel, termasuk
-- kode undangan dan hasil. Policy lama diganti, bukan ditambah.
drop policy if exists "Pengguna yang masuk membaca duel"
  on public.duels;

create policy "Host dan tamu membaca duelnya"
  on public.duels for select
  using (auth.uid() = host_id or auth.uid() = guest_id);

-- 3. Duels: UPDATE tidak boleh mengubah kolom pihak lain.
-- Policy RLS tidak bisa membatasi per kolom, jadi penjaganya trigger:
-- host tidak boleh mengubah kolom guest_*, tamu tidak boleh mengubah
-- kolom host_*, dan tidak ada yang boleh mengubah code, challenge_id,
-- host_id, atau created_at.
create or replace function public.check_duel_update_columns()
returns trigger
language plpgsql
as $$
begin
  if new.code is distinct from old.code
    or new.challenge_id is distinct from old.challenge_id
    or new.host_id is distinct from old.host_id
    or new.created_at is distinct from old.created_at then
    raise exception 'kolom identitas duel tidak boleh diubah';
  end if;
  if auth.uid() = old.host_id and auth.uid() is distinct from old.guest_id then
    if new.guest_id is distinct from old.guest_id
      or new.guest_name is distinct from old.guest_name
      or new.guest_passed is distinct from old.guest_passed
      or new.guest_passed_tests is distinct from old.guest_passed_tests
      or new.guest_passed_at is distinct from old.guest_passed_at then
      raise exception 'host tidak boleh mengubah kolom tamu';
    end if;
  end if;
  if auth.uid() = old.guest_id and auth.uid() is distinct from old.host_id then
    if new.host_name is distinct from old.host_name
      or new.host_passed is distinct from old.host_passed
      or new.host_passed_tests is distinct from old.host_passed_tests
      or new.host_passed_at is distinct from old.host_passed_at then
      raise exception 'tamu tidak boleh mengubah kolom host';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists check_duel_update_columns on public.duels;
create trigger check_duel_update_columns
  before update on public.duels
  for each row execute function public.check_duel_update_columns();

-- 4. Portfolios: tampilan publik dengan kolom terbatas + RPC.
-- Policy SELECT publik di tabel portfolios membiarkan anon select *
-- dan mendapatkan user_id. View dan RPC di bawah hanya mengembalikan
-- kolom yang memang ditampilkan halaman publik, tanpa user_id.
-- Langkah akhir (BELUM dilakukan di file ini, supaya aplikasi lama
-- tidak langsung rusak): setelah app/portofolio/[slug]/page.tsx
-- beralih memakai get_public_portfolio, hapus policy publik di tabel:
--   drop policy "Siapa saja membaca portofolio yang diterbitkan"
--     on public.portfolios;
-- Sampai langkah itu dilakukan, view/RPC ini sudah bisa dipakai dan
-- policy lama masih berlaku.
create or replace view public.public_portfolios as
select slug, display_name, bio, theme, works, stats, published, updated_at
from public.portfolios
where published = true;

grant select on public.public_portfolios to anon, authenticated;

create or replace function public.get_public_portfolio(p_slug text)
returns table (
  slug text,
  display_name text,
  bio text,
  theme text,
  works jsonb,
  stats jsonb,
  published boolean,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select p.slug, p.display_name, p.bio, p.theme, p.works, p.stats,
    p.published, p.updated_at
  from public.portfolios p
  where p.slug = p_slug and p.published = true;
$$;

grant execute on function public.get_public_portfolio(text)
  to anon, authenticated;

-- 5. CHECK constraint untuk profiles (daily_goal/streak_freezes).
-- Sebelumnya pengguna bisa update daily_goal=999 atau
-- streak_freezes=1000000 lewat client. Batas mengikuti aturan aplikasi
-- (target 1-3, freeze 0-2).
do $$
begin
  alter table public.profiles
    add constraint profiles_daily_goal_range
    check (daily_goal between 1 and 3);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_streak_freezes_range
    check (streak_freezes between 0 and 2);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_freeze_milestone_nonnegative
    check (freeze_milestone >= 0);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_display_name_length
    check (display_name is null or char_length(display_name) <= 60);
exception when duplicate_object then null;
end $$;

-- 6. handle_new_user: jangan gagal bila profil sudah ada, dan batasi
-- panjang display_name. Definisi lama di schema.sql memakai insert
-- biasa tanpa on conflict, jadi pendaftaran ulang/race bisa gagal.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(new.raw_user_meta_data ->> 'display_name', 60))
  on conflict (id) do nothing;
  return new;
end;
$$;
