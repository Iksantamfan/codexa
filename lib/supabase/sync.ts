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
    if (!done) {
      const { error } = await supabase
        .from("lesson_progress")
        .delete()
        .eq("user_id", userId)
        .eq("path_id", pathId)
        .eq("lesson_id", lessonId);
      return !error;
    }

    // Upsert atomik, bukan select lalu insert: dua tab/perangkat yang
    // menyimpan pelajaran yang sama tidak bisa membuat baris ganda
    // (unique user_id, path_id, lesson_id di schema).
    const { error: lessonError } = await supabase
      .from("lesson_progress")
      .upsert(
        { user_id: userId, path_id: pathId, lesson_id: lessonId },
        { onConflict: "user_id,path_id,lesson_id" },
      );
    if (lessonError) return false;

    // Hitungan harian naik atomik lewat RPC increment_activity_day
    // (insert ... on conflict do update lessons_done + 1 di server).
    // Kalau RPC belum diterapkan di Supabase, jatuh ke upsert biasa
    // dengan lessons_done 1: tidak atomik penuh, tapi tidak pernah
    // memakai pola baca-lalu-tulis yang kalah balapan.
    const today = new Date().toISOString().slice(0, 10);
    const { error: rpcError } = await supabase.rpc(
      "increment_activity_day",
      { p_day: today },
    );
    if (!rpcError) return true;
    const { error: dayError } = await supabase
      .from("activity_days")
      .upsert(
        { user_id: userId, day: today, lessons_done: 1 },
        { onConflict: "user_id,day", ignoreDuplicates: true },
      );
    return !dayError;
  } catch {
    // Gagal sinkron: progres lokal sudah tersimpan, coba lagi lain waktu.
    return false;
  }
}

export async function saveQuizResultRemote(
  pathId: string,
  lessonId: string,
  score: number,
  total: number,
): Promise<boolean> {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!userId) return false;
  try {
    const { error } = await supabase.from("quiz_results").upsert(
      {
        user_id: userId,
        path_id: pathId,
        lesson_id: lessonId,
        score,
        total,
      },
      { onConflict: "user_id,path_id,lesson_id" },
    );
    return !error;
  } catch {
    return false;
  }
}
