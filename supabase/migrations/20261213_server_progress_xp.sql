-- Codexa: progres/XP dihitung server (temuan Kritikal 3, audit 13 Des 2026).
--
-- STATUS: DISIAPKAN SAJA, BELUM DITERAPKAN. Jangan jalankan ke Supabase
-- live sebelum disetujui. Setelah disetujui, jalankan file ini di SQL
-- Editor project Supabase Codexa, lalu ubah client bertahap:
--   1. lib/supabase/sync.ts: saveQuizResultRemote diganti memanggil
--      RPC submit_quiz_answer per soal (bukan upsert skor dari client).
--   2. lib/supabase/sync.ts: saveLessonRemote diganti RPC
--      mark_lesson_complete / mark_lesson_incomplete (atomik).
--   3. XP di UI dihitung dari RPC get_user_xp, bukan dari
--      localStorage. localStorage tetap dipakai sebagai cache offline,
--      bukan sumber kebenaran.
-- Client di ronde ini TIDAK diubah ke RPC tersebut; hardening client
-- (XP dihitung ulang dari completed, daily dikurangi saat batal,
-- nilai mustahil ditolak) sudah dilakukan di lib/progress.ts.
--
-- Prinsip: skor kuis tidak pernah diterima dari client. Client hanya
-- mengirim jawaban per soal (benar/salah per indeks), skor dihitung
-- server dari jawaban yang tersimpan. XP = 10 * jumlah pelajaran di
-- lesson_progress, dihitung server, tidak pernah disimpan dari client.

-- ---------------------------------------------------------------------------
-- 1. Tabel jawaban kuis per soal (sumber kebenaran skor)
-- ---------------------------------------------------------------------------
create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  question_index integer not null,
  correct boolean not null,
  answered_at timestamptz not null default now(),
  unique (user_id, path_id, lesson_id, question_index),
  constraint quiz_answers_question_index_nonneg check (question_index >= 0),
  constraint quiz_answers_ids_not_empty check (path_id <> '' and lesson_id <> '')
);

alter table public.quiz_answers enable row level security;

drop policy if exists "Pengguna membaca jawaban kuis sendiri" on public.quiz_answers;
create policy "Pengguna membaca jawaban kuis sendiri"
  on public.quiz_answers for select
  using (auth.uid() = user_id);

drop policy if exists "Pengguna menulis jawaban kuis sendiri" on public.quiz_answers;
create policy "Pengguna menulis jawaban kuis sendiri"
  on public.quiz_answers for insert
  with check (auth.uid() = user_id);

drop policy if exists "Pengguna mengubah jawaban kuis sendiri" on public.quiz_answers;
create policy "Pengguna mengubah jawaban kuis sendiri"
  on public.quiz_answers for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 2. Tabel hasil kuis (skor dihitung server, client hanya membaca)
--    Tabel ini sudah dipakai client (upsert dari lib/supabase/sync.ts)
--    tapi belum pernah dibuat di migrasi mana pun.
-- ---------------------------------------------------------------------------
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  score integer not null default 0,
  total integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, path_id, lesson_id),
  constraint quiz_results_score_range check (score >= 0 and score <= total),
  constraint quiz_results_total_positive check (total > 0)
);

alter table public.quiz_results enable row level security;

drop policy if exists "Pengguna membaca hasil kuis sendiri" on public.quiz_results;
create policy "Pengguna membaca hasil kuis sendiri"
  on public.quiz_results for select
  using (auth.uid() = user_id);

-- Sengaja TIDAK ada policy INSERT/UPDATE langsung untuk quiz_results:
-- skor hanya boleh ditulis lewat RPC submit_quiz_answer di bawah.
-- Upsert client lama ke tabel ini akan ditolak RLS setelah migrasi ini
-- diterapkan, jadi client harus pindah ke RPC sebelum/saat migrasi live.

-- ---------------------------------------------------------------------------
-- 3. Batas nilai di tabel yang sudah ada (temuan c7: daily_goal=999,
--    streak_freezes=1000000 bisa ditulis langsung)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_daily_goal_range'
  ) then
    alter table public.profiles
      add constraint profiles_daily_goal_range
      check (daily_goal between 1 and 3);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_streak_freezes_range'
  ) then
    alter table public.profiles
      add constraint profiles_streak_freezes_range
      check (streak_freezes between 0 and 2);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_freeze_milestone_nonneg'
  ) then
    alter table public.profiles
      add constraint profiles_freeze_milestone_nonneg
      check (freeze_milestone >= 0);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'activity_days_lessons_done_nonneg'
  ) then
    alter table public.activity_days
      add constraint activity_days_lessons_done_nonneg
      check (lessons_done >= 0);
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 4. RPC: kirim satu jawaban kuis, skor dihitung server
--    Mengembalikan skor dan total terbaru untuk pelajaran itu.
--    total = jumlah soal yang sudah dijawab di pelajaran itu (bukan dari
--    client), jadi client tidak bisa mengklaim total/skor yang lebih besar.
-- ---------------------------------------------------------------------------
create or replace function public.submit_quiz_answer(
  p_path_id text,
  p_lesson_id text,
  p_question_index integer,
  p_correct boolean
)
returns table (score integer, total integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_score integer;
  v_total integer;
begin
  if p_path_id is null or p_path_id = '' or p_lesson_id is null or p_lesson_id = '' then
    raise exception 'path_id dan lesson_id wajib diisi';
  end if;
  if p_question_index is null or p_question_index < 0 or p_question_index > 99 then
    raise exception 'question_index di luar rentang';
  end if;

  insert into public.quiz_answers (user_id, path_id, lesson_id, question_index, correct)
  values (auth.uid(), p_path_id, p_lesson_id, p_question_index, p_correct)
  on conflict (user_id, path_id, lesson_id, question_index)
  do update set correct = excluded.correct, answered_at = now();

  select count(*)::integer,
         count(*) filter (where correct)::integer
    into v_total, v_score
    from public.quiz_answers
    where user_id = auth.uid()
      and path_id = p_path_id
      and lesson_id = p_lesson_id;

  insert into public.quiz_results (user_id, path_id, lesson_id, score, total, updated_at)
  values (auth.uid(), p_path_id, p_lesson_id, v_score, v_total, now())
  on conflict (user_id, path_id, lesson_id)
  do update set score = excluded.score, total = excluded.total, updated_at = now();

  return query select v_score, v_total;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. RPC: XP dihitung server dari lesson_progress (10 XP per pelajaran)
-- ---------------------------------------------------------------------------
create or replace function public.get_user_xp()
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select (count(*)::integer * 10)
  from public.lesson_progress
  where user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- 6. RPC: tandai pelajaran selesai / batal, atomik (menggantikan
--    select-lalu-insert di saveLessonRemote yang rawan race/TOCTOU).
--    Hitungan harian di activity_days naik/turun bersamaan, tidak bisa
--    di-farm dari client karena dihitung dari baris lesson_progress.
-- ---------------------------------------------------------------------------
create or replace function public.mark_lesson_complete(
  p_path_id text,
  p_lesson_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inserted boolean;
begin
  if p_path_id is null or p_path_id = '' or p_lesson_id is null or p_lesson_id = '' then
    raise exception 'path_id dan lesson_id wajib diisi';
  end if;

  insert into public.lesson_progress (user_id, path_id, lesson_id)
  values (auth.uid(), p_path_id, p_lesson_id)
  on conflict (user_id, path_id, lesson_id) do nothing
  returning true into v_inserted;

  -- Hanya naikkan hitungan harian kalau pelajaran ini memang baru selesai.
  if v_inserted then
    insert into public.activity_days (user_id, day, lessons_done)
    values (auth.uid(), current_date, 1)
    on conflict (user_id, day)
    do update set lessons_done = public.activity_days.lessons_done + 1;
  end if;
end;
$$;

create or replace function public.mark_lesson_incomplete(
  p_path_id text,
  p_lesson_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted boolean;
begin
  if p_path_id is null or p_path_id = '' or p_lesson_id is null or p_lesson_id = '' then
    raise exception 'path_id dan lesson_id wajib diisi';
  end if;

  delete from public.lesson_progress
  where user_id = auth.uid() and path_id = p_path_id and lesson_id = p_lesson_id
  returning true into v_deleted;

  -- Kurangi hitungan harian hari ini kalau pelajaran ini memang dibatalkan.
  if v_deleted then
    update public.activity_days
    set lessons_done = greatest(0, lessons_done - 1)
    where user_id = auth.uid() and day = current_date;
  end if;
end;
$$;
