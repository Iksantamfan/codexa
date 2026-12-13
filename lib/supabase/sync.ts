import { createClient } from "./client";
import { lessonKey } from "../progress";
import {
  normalizeDailyCounts,
  normalizeGoalState,
  type DailyCounts,
  type GoalState,
} from "../daily-goal";

/**
 * Sinkronisasi progres ke Supabase untuk pengguna yang sudah masuk.
 * Semua fungsi aman dipanggil saat belum masuk: hasilnya null/false dan
 * pemanggil memakai localStorage sebagai gantinya. Kegagalan jaringan
 * tidak pernah memblokir UI, progres lokal tetap jadi sumber kebenaran.
 *
 * Catatan penting: client Supabase tidak melempar (throw) saat query
 * gagal, ia mengembalikan `{ error }`. Jadi setiap operasi di sini
 * memeriksa `error` secara eksplisit dan mengembalikan boolean, bukan
 * mengandalkan try/catch saja.
 */

export type RemoteProgress = {
  completed: string[];
  activity: string[];
  /** Pelajaran selesai per tanggal, dari kolom lessons_done. */
  daily: DailyCounts;
  /** Target harian + freeze, dari tabel profiles. Null bila baris
   * profil belum bisa dibaca. */
  goal: GoalState | null;
  /** True hanya bila profil berhasil dibaca. False berarti goal di atas
   * null karena gagal baca, bukan karena akun belum punya target: pemanggil
   * tidak boleh memakai nilai default untuk menimpa target akun. */
  goalLoaded: boolean;
};

/** Satu client browser dipakai ulang, bukan dibuat baru tiap panggilan. */
let cachedClient: ReturnType<typeof createClient> | null = null;

function getSupabase() {
  if (!cachedClient) cachedClient = createClient();
  return cachedClient;
}

async function getUserId(): Promise<string | null> {
  try {
    const supabase = getSupabase();
    const { data } = await supabase.auth.getUser();
    return data.user ? data.user.id : null;
  } catch {
    return null;
  }
}

export async function loadRemoteProgress(): Promise<RemoteProgress | null> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return null;
  const [lp, ad, prof] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("path_id, lesson_id")
      .eq("user_id", userId),
    supabase
      .from("activity_days")
      .select("day, lessons_done")
      .eq("user_id", userId),
    supabase
      .from("profiles")
      .select("daily_goal, streak_freezes, freeze_used_dates, freeze_milestone")
      .eq("id", userId)
      .maybeSingle(),
  ]);
  // Progres dan hari aktif wajib terbaca; kalau salah satunya gagal,
  // kembalikan null supaya pemanggil tidak menggabung data setengah.
  if (lp.error || ad.error) return null;
  // Profil boleh gagal sendiri (misal kolom migrasi belum diterapkan):
  // progres tetap dikembalikan, tapi goalLoaded false supaya pemanggil
  // tahu goal null di sini bukan data akun yang sebenarnya.
  const goalLoaded = !prof.error && Boolean(prof.data);
  const daily: DailyCounts = {};
  for (const row of ad.data ?? []) {
    const day = row.day as string;
    const count = row.lessons_done as number | null;
    if (day) daily[day] = typeof count === "number" ? count : 1;
  }
  return {
    completed: (lp.data ?? []).map((r) =>
      lessonKey(r.path_id as string, r.lesson_id as string),
    ),
    activity: (ad.data ?? []).map((r) => r.day as string),
    daily: normalizeDailyCounts(daily),
    goal:
      goalLoaded && prof.data
        ? normalizeGoalState({
            goal: prof.data.daily_goal,
            freezes: prof.data.streak_freezes,
            freezeUsed: prof.data.freeze_used_dates,
            freezeMilestone: prof.data.freeze_milestone,
          })
        : null,
    goalLoaded,
  };
}

/** Simpan target harian + freeze ke profil akun. Aman dipanggil saat
 * belum masuk atau saat kolom migrasi belum diterapkan: gagal diam-diam,
 * progres lokal tetap jalan. Mengembalikan true hanya bila tersimpan. */
export async function saveGoalRemote(goal: GoalState): Promise<boolean> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return false;
  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        daily_goal: goal.goal,
        streak_freezes: goal.freezes,
        freeze_used_dates: goal.freezeUsed,
        freeze_milestone: goal.freezeMilestone,
      })
      .eq("id", userId);
    return !error;
  } catch {
    // Gagal sinkron: progres lokal sudah tersimpan, coba lagi lain waktu.
    return false;
  }
}

export async function saveLessonRemote(
  pathId: string,
  lessonId: string,
  done: boolean,
): Promise<boolean> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return false;
  try {
    // Atomik lewat RPC mark_lesson_complete / mark_lesson_incomplete:
    // baris lesson_progress dan hitungan harian activity_days diubah
    // bersamaan di server, tidak bisa di-farm dari client. Tidak ada
    // lagi tulis langsung ke tabel dari client.
    const { error } = await supabase.rpc(
      done ? "mark_lesson_complete" : "mark_lesson_incomplete",
      { p_path_id: pathId, p_lesson_id: lessonId },
    );
    return !error;
  } catch {
    // Gagal sinkron: progres lokal sudah tersimpan, coba lagi lain waktu.
    return false;
  }
}

/** Simpan hasil kuis lewat RPC submit_quiz_answer, satu panggilan per
 * soal. Skor dihitung server dari jawaban yang tersimpan, client tidak
 * pernah mengirim skor. Mengembalikan true hanya bila semua jawaban
 * tersimpan. */
export async function saveQuizResultRemote(
  pathId: string,
  lessonId: string,
  answers: boolean[],
): Promise<boolean> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return false;
  if (answers.length === 0) return false;
  try {
    for (let i = 0; i < answers.length; i++) {
      const { error } = await supabase.rpc("submit_quiz_answer", {
        p_path_id: pathId,
        p_lesson_id: lessonId,
        p_question_index: i,
        p_correct: answers[i] === true,
      });
      if (error) return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** XP dari server (RPC get_user_xp): 10 XP per pelajaran di
 * lesson_progress. Null bila belum masuk atau RPC gagal, pemanggil
 * memakai XP lokal sebagai cache offline. */
export async function loadRemoteXp(): Promise<number | null> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return null;
  try {
    const { data, error } = await supabase.rpc("get_user_xp");
    if (error) return null;
    if (typeof data === "number") return data;
    if (Array.isArray(data) && typeof data[0] === "number") return data[0];
    return null;
  } catch {
    return null;
  }
}
