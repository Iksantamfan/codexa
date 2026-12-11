import { createClient } from "./client";
import { lessonKey } from "../progress";

/**
 * Sinkronisasi progres ke Supabase untuk pengguna yang sudah masuk.
 * Semua fungsi aman dipanggil saat belum masuk: hasilnya null/false dan
 * pemanggil memakai localStorage sebagai gantinya. Kegagalan jaringan
 * tidak pernah memblokir UI, progres lokal tetap jadi sumber kebenaran.
 */

export type RemoteProgress = {
  completed: string[];
  activity: string[];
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
  const [lp, ad] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("path_id, lesson_id")
      .eq("user_id", userId),
    supabase.from("activity_days").select("day").eq("user_id", userId),
  ]);
  if (lp.error || ad.error) return null;
  return {
    completed: (lp.data ?? []).map((r) =>
      lessonKey(r.path_id as string, r.lesson_id as string),
    ),
    activity: (ad.data ?? []).map((r) => r.day as string),
  };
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
        .select("id")
        .eq("user_id", userId)
        .eq("day", today)
        .limit(1);
      if (!day || day.length === 0) {
        await supabase
          .from("activity_days")
          .insert({ user_id: userId, day: today });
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
