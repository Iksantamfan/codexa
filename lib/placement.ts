/**
 * Tes Penempatan Cepat (Opus no 3).
 *
 * Tes singkat 12 soal pilihan ganda, sekitar 5 menit, campuran HTML,
 * CSS, dan JavaScript dari mudah ke sedang. Soalnya BUKAN soal baru:
 * setiap soal diambil langsung dari kuis pelajaran yang sudah ada di
 * `lib/curriculum.ts`, ditunjuk lewat pathId + lessonId + indeks soal.
 * Jadi tidak ada soal yang keluar dari kurikulum.
 *
 * Aturan penempatan, sengaja sederhana supaya bisa dijelaskan:
 *
 * - Satu soal mewakili satu pelajaran. Soal dijawab benar berarti
 *   pelajaran itu sudah dikuasai, jadi ditandai "bisa dilewati".
 * - Pelajaran yang bisa dilewati BUKAN pelajaran selesai: progres dan
 *   XP tidak berubah, pengguna tetap boleh mengambilnya kapan saja,
 *   dan penandaan bisa dibatalkan satu per satu.
 * - Level disarankan dari skor total: 0-4 Pemula, 5-8 Dasar, 9-12
 *   Menengah.
 * - Pelajaran yang disarankan untuk dimulai adalah pelajaran pertama
 *   dalam urutan kurikulum yang belum selesai dan belum dilewati.
 * - Tes bisa diulang kapan saja. Hasil baru menggantikan hasil lama
 *   dan TIDAK menghapus progres yang sudah ada.
 * - Disimpan di localStorage perangkat saja (kunci
 *   `codexa-placement-v1`), seperti Mesin Waktu dan Pengingat Ulang.
 *   Tidak ada sinkronisasi Supabase, jadi hasil tes tidak ikut pindah
 *   perangkat dan sama untuk tamu maupun akun.
 */

import { PATHS, getLesson, type QuizQuestion } from "./curriculum";

export const PLACEMENT_KEY = "codexa-placement-v1";

/** Satu soal tes penempatan: rujukan ke soal kuis yang sudah ada. */
export type PlacementRef = {
  pathId: string;
  lessonId: string;
  /** Indeks soal di dalam `quiz` pelajaran tersebut. */
  quizIndex: number;
};

export type PlacementQuestion = {
  question: QuizQuestion;
  pathId: string;
  lessonId: string;
  lessonTitle: string;
};

/**
 * 12 soal, urut dari mudah ke sedang: 6 HTML dasar, 3 CSS dasar,
 * 3 JavaScript dasar. Tiap soal memakai soal pertama kuis pelajarannya
 * (soal pertama kuis selalu soal paling dasar di pelajaran itu).
 */
export const PLACEMENT_QUESTIONS: PlacementRef[] = [
  { pathId: "html", lessonId: "pengenalan-html", quizIndex: 0 },
  { pathId: "html", lessonId: "struktur-dokumen", quizIndex: 0 },
  { pathId: "html", lessonId: "heading-dan-paragraf", quizIndex: 0 },
  { pathId: "html", lessonId: "list", quizIndex: 0 },
  { pathId: "html", lessonId: "form", quizIndex: 0 },
  { pathId: "html", lessonId: "semantic-html", quizIndex: 0 },
  { pathId: "css", lessonId: "pengenalan-css", quizIndex: 0 },
  { pathId: "css", lessonId: "box-model", quizIndex: 0 },
  { pathId: "css", lessonId: "flexbox", quizIndex: 0 },
  { pathId: "javascript", lessonId: "pengenalan-javascript", quizIndex: 0 },
  { pathId: "javascript", lessonId: "operator", quizIndex: 0 },
  { pathId: "javascript", lessonId: "kondisi", quizIndex: 0 },
];

export const PLACEMENT_TOTAL = PLACEMENT_QUESTIONS.length;

export type PlacementResult = {
  /** Skor benar dari total soal. */
  score: number;
  total: number;
  /** Benar/salah per soal, seurutan PLACEMENT_QUESTIONS. */
  answers: boolean[];
  /** Kunci "pathId/lessonId" pelajaran yang bisa dilewati. */
  skipped: string[];
  /** Waktu tes selesai, ISO. */
  at: string;
};

export type PlacementLevel = {
  id: "pemula" | "dasar" | "menengah";
  title: string;
  description: string;
};

export function placementQuestions(): PlacementQuestion[] {
  const resolved: PlacementQuestion[] = [];
  for (const ref of PLACEMENT_QUESTIONS) {
    const found = getLesson(ref.pathId, ref.lessonId);
    const question = found?.lesson.quiz?.[ref.quizIndex];
    if (!found || !question) continue;
    resolved.push({
      question,
      pathId: ref.pathId,
      lessonId: ref.lessonId,
      lessonTitle: found.lesson.title,
    });
  }
  return resolved;
}

export function lessonKey(pathId: string, lessonId: string): string {
  return `${pathId}/${lessonId}`;
}

/** Nilai jawaban tes: jawaban null dihitung salah. */
export function gradePlacement(
  answers: (number | null)[],
): { score: number; correct: boolean[] } {
  const questions = placementQuestions();
  const correct = questions.map(
    (q, i) => answers[i] != null && answers[i] === q.question.answer,
  );
  return { score: correct.filter(Boolean).length, correct };
}

export function skippedForAnswers(correct: boolean[]): string[] {
  const questions = placementQuestions();
  return questions
    .filter((_, i) => correct[i])
    .map((q) => lessonKey(q.pathId, q.lessonId));
}

export function levelForScore(score: number): PlacementLevel {
  if (score >= 9) {
    return {
      id: "menengah",
      title: "Menengah",
      description:
        "Dasar HTML dan CSS kamu sudah kuat. Kamu siap lanjut ke JavaScript, dan boleh mengulang pelajaran dasar kapan saja kalau mau.",
    };
  }
  if (score >= 5) {
    return {
      id: "dasar",
      title: "Dasar",
      description:
        "HTML dasar kamu sudah kuat. Lanjut ke CSS, dan pelajaran yang sudah kamu kuasai bisa dilewati.",
    };
  }
  return {
    id: "pemula",
    title: "Pemula",
    description:
      "Mulai dari awal, pelan-pelan. Kurikulum Codexa disusun dari yang paling dasar, jadi kamu tidak akan ketinggalan.",
  };
}

export function subjectBreakdown(correct: boolean[]): {
  pathId: string;
  title: string;
  correct: number;
  total: number;
}[] {
  const questions = placementQuestions();
  const byPath = new Map<string, { correct: number; total: number }>();
  questions.forEach((q, i) => {
    const entry = byPath.get(q.pathId) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (correct[i]) entry.correct += 1;
    byPath.set(q.pathId, entry);
  });
  return ["html", "css", "javascript"].map((pathId) => {
    const path = PATHS.find((p) => p.id === pathId);
    const entry = byPath.get(pathId) ?? { correct: 0, total: 0 };
    return {
      pathId,
      title: path?.title ?? pathId,
      correct: entry.correct,
      total: entry.total,
    };
  });
}

/**
 * Pelajaran pertama dalam urutan kurikulum yang belum selesai dan
 * belum dilewati. Null kalau semua pelajaran sudah selesai atau
 * dilewati.
 */
export function recommendedStart(
  skipped: string[],
  completed: string[],
): { pathId: string; lessonId: string; title: string } | null {
  const skipSet = new Set(skipped);
  const doneSet = new Set(completed);
  for (const path of PATHS) {
    for (const lesson of path.lessons) {
      const key = lessonKey(path.id, lesson.id);
      if (skipSet.has(key) || doneSet.has(key)) continue;
      return { pathId: path.id, lessonId: lesson.id, title: lesson.title };
    }
  }
  return null;
}

export function buildPlacementResult(
  answers: (number | null)[],
): PlacementResult {
  const { score, correct } = gradePlacement(answers);
  return {
    score,
    total: placementQuestions().length,
    answers: correct,
    skipped: skippedForAnswers(correct),
    at: new Date().toISOString(),
  };
}

function normalizePlacement(raw: unknown): PlacementResult | null {
  if (typeof raw !== "object" || raw === null) return null;
  const parsed = raw as Partial<PlacementResult>;
  if (typeof parsed.score !== "number" || typeof parsed.total !== "number") {
    return null;
  }
  if (!Array.isArray(parsed.answers) || !Array.isArray(parsed.skipped)) {
    return null;
  }
  const total = placementQuestions().length;
  if (parsed.total !== total || parsed.answers.length !== total) return null;
  if (
    typeof parsed.score !== "number" ||
    !Number.isInteger(parsed.score) ||
    parsed.score < 0 ||
    parsed.score > total
  ) {
    return null;
  }
  if (!parsed.answers.every((a) => typeof a === "boolean")) return null;
  // Skor harus cocok dengan jawabannya: hitung ulang dari answers
  // supaya skor hasil edit manual yang tidak konsisten diperbaiki,
  // bukan dipercaya begitu saja.
  const score = parsed.answers.filter(Boolean).length;
  // Hanya kunci pelajaran yang benar-benar ada di kurikulum.
  const validKeys = new Set(
    PATHS.flatMap((p) => p.lessons.map((l) => lessonKey(p.id, l.id))),
  );
  const skipped = parsed.skipped.filter(
    (k): k is string => typeof k === "string" && validKeys.has(k),
  );
  return {
    score,
    total,
    answers: parsed.answers,
    skipped,
    at: typeof parsed.at === "string" ? parsed.at : new Date().toISOString(),
  };
}

export function loadPlacement(): PlacementResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PLACEMENT_KEY);
    if (!raw) return null;
    return normalizePlacement(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function savePlacement(result: PlacementResult): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PLACEMENT_KEY, JSON.stringify(result));
  } catch {
    // Penyimpanan tidak tersedia, hasil sesi ini tetap tampil.
  }
}

/** Hapus satu penandaan lewati, kembalikan hasil yang sudah diperbarui. */
export function removeSkip(
  result: PlacementResult,
  key: string,
): PlacementResult {
  const next = { ...result, skipped: result.skipped.filter((k) => k !== key) };
  savePlacement(next);
  return next;
}

export function clearPlacement(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PLACEMENT_KEY);
  } catch {
    // Abaikan.
  }
}
