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
 */

export type RemoteProgress = {
  completed: string[];
  activity: string[];
  /** Pelajaran selesai per tanggal, dari kolom lessons_done. */
  daily: DailyCounts;
  /** Target harian + freeze, dari tabel profiles. Null bila baris
   * profil belum bisa dibaca. */
  goal: GoalState | null;
};

async function getUserId(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    return data.user ? data.user.id : null;
  } catch {
    return null;
  }
}

export async function loadRemoteProgress(): Promise<RemoteProgress | null> {
  const supabase = createClient();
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
  if (lp.error || ad.error) return null;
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
      prof.data && !prof.error
        ? normalizeGoalState({
            goal: prof.data.daily_goal,
            freezes: prof.data.streak_freezes,
            freezeUsed: prof.data.freeze_used_dates,
            freezeMilestone: prof.data.freeze_milestone,
          })
        : null,
  };
}

/** Simpan target harian + freeze ke profil akun. Aman dipanggil saat
 * belum masuk atau saat kolom migrasi belum diterapkan: gagal diam-diam,
 * progres lokal tetap jalan. */
export async function saveGoalRemote(goal: GoalState): Promise<void> {
  const supabase = createClient();
  const userId = await getUserId();
  if (!userId) return;
  try {
    await supabase
      .from("profiles")
      .update({
        daily_goal: goal.goal,
        streak_freezes: goal.freezes,
        freeze_used_dates: goal.freezeUsed,
        freeze_milestone: goal.freezeMilestone,
      })
      .eq("id", userId);
  } catch {
    // Gagal sinkron: progres lokal sudah tersimpan, coba lagi lain waktu.
  }
}

export async function saveLessonRemote(
  pathId: string,
  lessonId: string,
  done: boolean,
): Promise<void> {
  const supabase = createClient();
  const userId = await getUserId();
  if (!userId) return;
  try {
    if (done) {
      const { data } = await supabase
        .from("lesson_progress")
        .select("id")
        .eq("user_id", userId)
        .eq("path_id", pathId)
        .eq("lesson_id", lessonId)
        .limit(1);
      if (!data || data.length === 0) {
        await supabase
          .from("lesson_progress")
          .insert({ user_id: userId, path_id: pathId, lesson_id: lessonId });
      }
      const today = new Date().toISOString().slice(0, 10);
      const { data: day } = await supabase
        .from("activity_days")
        .select("id, lessons_done")
        .eq("user_id", userId)
        .eq("day", today)
        .limit(1);
      if (!day || day.length === 0) {
        await supabase
          .from("activity_days")
          .insert({ user_id: userId, day: today, lessons_done: 1 });
      } else {
        // Satu pelajaran lagi selesai hari ini, naikkan hitungannya.
        await supabase
          .from("activity_days")
          .update({ lessons_done: ((day[0].lessons_done as number | null) ?? 0) + 1 })
          .eq("id", day[0].id);
      }
    } else {
      await supabase
        .from("lesson_progress")
        .delete()
        .eq("user_id", userId)
        .eq("path_id", pathId)
        .eq("lesson_id", lessonId);
    }
  } catch {
    // Gagal sinkron: progres lokal sudah tersimpan, coba lagi lain waktu.
  }
}

export async function saveQuizResultRemote(
  pathId: string,
  lessonId: string,
  score: number,
  total: number,
): Promise<boolean> {
  const supabase = createClient();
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
