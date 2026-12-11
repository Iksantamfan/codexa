import { createClient } from "./supabase/client";

/**
 * Sinkronisasi hasil tantangan ke Supabase (tabel `challenge_submissions`).
 * Aman dipanggil saat belum masuk atau saat jaringan gagal: hasilnya
 * false dan pemanggil memakai localStorage sebagai gantinya.
 */

async function getUserId(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    return data.user ? data.user.id : null;
  } catch {
    return null;
  }
}

export async function saveSubmissionRemote(
  challengeId: string,
  code: string,
  passed: boolean,
  passedTests: number,
  totalTests: number,
): Promise<boolean> {
  const supabase = createClient();
  const userId = await getUserId();
  if (!userId) return false;
  try {
    const { error } = await supabase.from("challenge_submissions").upsert(
      {
        user_id: userId,
        challenge_id: challengeId,
        code,
        passed,
        passed_tests: passedTests,
        total_tests: totalTests,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "user_id,challenge_id" },
    );
    return !error;
  } catch {
    return false;
  }
}

export async function loadPassedRemote(): Promise<string[] | null> {
  const supabase = createClient();
  const userId = await getUserId();
  if (!userId) return null;
  try {
    const { data, error } = await supabase
      .from("challenge_submissions")
      .select("challenge_id")
      .eq("user_id", userId)
      .eq("passed", true);
    if (error || !data) return null;
    return (data as { challenge_id: string }[]).map((r) => r.challenge_id);
  } catch {
    return null;
  }
}
