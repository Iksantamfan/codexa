/**
 * Hasil kuis tersimpan di perangkat (dipakai saat belum masuk atau
 * sinkronisasi ke akun gagal). Kunci memakai "pathId/lessonId".
 */

export type QuizResult = {
  score: number;
  total: number;
  at: string;
};

export function quizLocalKey(pathId: string, lessonId: string): string {
  return `codexa-quiz-${pathId}/${lessonId}`;
}

export function loadQuizLocal(pathId: string, lessonId: string): QuizResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(quizLocalKey(pathId, lessonId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuizResult;
    if (typeof parsed.score !== "number" || typeof parsed.total !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveQuizLocal(
  pathId: string,
  lessonId: string,
  result: QuizResult,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(quizLocalKey(pathId, lessonId), JSON.stringify(result));
  } catch {
    // Penyimpanan tidak tersedia, hasil sesi ini tetap tampil.
  }
}
