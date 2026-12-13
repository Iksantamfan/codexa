import {
  clearGuestProgress,
  loadGuestProgress,
  type ProgressState,
} from "./progress";
import {
  defaultGoalState,
  goalStateChanged,
  mergeGoalStates,
} from "./daily-goal";
import { loadQuizLocal, quizLocalKey } from "./quiz-progress";
import {
  loadRemoteProgress,
  saveGoalRemote,
  saveLessonRemote,
  saveQuizResultRemote,
} from "./supabase/sync";

/**
 * Pelajaran pertama kurikulum, satu-satunya yang boleh dibuka tanpa
 * login. ID ini diambil dari lib/curriculum.ts (jalur html, pelajaran
 * pengenalan-html).
 */
export const GUEST_LESSON_PATH = "html";
export const GUEST_LESSON_ID = "pengenalan-html";
export const GUEST_LESSON_HREF = `/learn/${GUEST_LESSON_PATH}/${GUEST_LESSON_ID}`;

/** Header yang dipasang proxy untuk menandai permintaan pelajaran tamu.
 * Header ini hanya petunjuk render untuk layout; gerbang keamanan tetap
 * di proxy.ts yang memeriksa sesi Supabase. */
export const GUEST_LESSON_HEADER = "x-codexa-guest-lesson";

export function isGuestLessonPath(pathname: string): boolean {
  return pathname === GUEST_LESSON_HREF;
}

/**
 * Pindahkan progres tamu ke akun: pelajaran yang hanya ada di perangkat
 * diunggah ke Supabase, begitu juga hasil kuis pelajaran tamu. Progres
 * akun yang sudah ada tidak pernah ditimpa, yang digabung hanya yang
 * belum ada di akun. Setelah berhasil, kunci tamu dibersihkan.
 * Mengembalikan progres tamu yang dipindahkan, atau null bila tidak ada
 * yang perlu dipindahkan atau remote belum bisa dibaca (coba lagi saat
 * masuk berikutnya, data tamu tetap tersimpan).
 */
export async function migrateGuestProgress(): Promise<ProgressState | null> {
  if (typeof window === "undefined") return null;
  const guest = loadGuestProgress();
  const guestQuiz = loadQuizLocal(GUEST_LESSON_PATH, GUEST_LESSON_ID);
  const guestGoalChanged = goalStateChanged(guest.goal, defaultGoalState());
  if (
    guest.completed.length === 0 &&
    guest.activity.length === 0 &&
    !guestQuiz &&
    !guestGoalChanged
  ) {
    return null;
  }
  const remote = await loadRemoteProgress();
  if (!remote) return null;
  // Data tamu hanya dihapus bila SEMUA langkah sinkron berhasil. Kalau
  // satu saja gagal, data tamu tetap tersimpan dan migrasi dicoba lagi
  // saat masuk berikutnya.
  let allOk = true;
  const missing = guest.completed.filter(
    (key) => !remote.completed.includes(key),
  );
  for (const key of missing) {
    const [pathId, lessonId] = key.split("/");
    if (pathId && lessonId) {
      if (!(await saveLessonRemote(pathId, lessonId, true))) allOk = false;
    }
  }
  // Target harian dan freeze tamu ikut pindah ke akun, digabung dengan
  // yang sudah ada di akun supaya tidak ada yang tertimpa. Hanya bila
  // profil akun berhasil dibaca: kalau goal akun gagal dibaca, gabung
  // dengan default akan menimpa target akun dengan target tamu.
  if (guestGoalChanged && remote.goalLoaded) {
    if (
      !(await saveGoalRemote(
        mergeGoalStates(guest.goal, remote.goal ?? defaultGoalState()),
      ))
    ) {
      allOk = false;
    }
  } else if (guestGoalChanged) {
    allOk = false;
  }
  if (guestQuiz) {
    // Kuis tamu hanya menyimpan skor/total, bukan jawaban per soal.
    // Susun jawaban dari skornya (soal benar di depan) supaya skor dan
    // total yang dipindah sama persis; detail per soal tamu memang
    // tidak pernah tercatat.
    const score = Math.max(
      0,
      Math.min(guestQuiz.score, guestQuiz.total),
    );
    const answers = Array.from(
      { length: Math.max(0, guestQuiz.total) },
      (_, i) => i < score,
    );
    if (
      !(await saveQuizResultRemote(
        GUEST_LESSON_PATH,
        GUEST_LESSON_ID,
        answers,
      ))
    ) {
      allOk = false;
    }
  }
  if (!allOk) return null;
  clearGuestProgress();
  try {
    window.localStorage.removeItem(
      quizLocalKey(GUEST_LESSON_PATH, GUEST_LESSON_ID),
    );
  } catch {
    // Abaikan.
  }
  return guest;
}
