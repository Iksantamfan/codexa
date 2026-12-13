/**
 * Pengingat Ulang Pintar / Spaced Repetition (round-4 no 5).
 *
 * Semua fungsi di file ini murni kecuali helper `*Now` di bawah, yang
 * membaca dan menulis localStorage. Aturan yang dipakai, sengaja
 * sederhana supaya bisa dijelaskan ke pengguna:
 *
 * - Soal kuis yang dijawab salah masuk daftar ulang. Latihan yang gagal
 *   3 kali berurutan juga masuk, sebagai butir tingkat pelajaran.
 * - Jarak ulang memanjang tiap jawaban benar di sesi ulang: 1 hari,
 *   lalu 3 hari, lalu 7 hari, lalu 14 hari. Level tertinggi 3, jaraknya
 *   tetap 14 hari.
 * - Jawaban salah di sesi ulang mengulang dari awal: level 0, muncul
 *   lagi besok.
 * - Jawaban benar langsung di pelajaran (coba lagi) TIDAK memajukan
 *   level. Yang diuji di sesi ulang adalah ingatan setelah jeda,
 *   bukan perbaikan seketika.
 * - Disimpan di localStorage perangkat saja (kunci `codexa-review-v1`),
 *   seperti Mesin Waktu. Tidak ada sinkronisasi Supabase, jadi daftar
 *   ulang tidak ikut pindah perangkat dan sama untuk tamu maupun akun.
 */

import { getLesson } from "@/lib/curriculum";
import {
  addDaysLocal,
  daysBetweenLocal,
  isDateStr,
  todayLocalKey,
} from "@/lib/date";

export const REVIEW_KEY = "codexa-review-v1";
/** Butir jatuh tempo paling banyak yang ditampilkan di kartu. */
export const REVIEW_MAX_DUE = 5;
/** Jarak ulang dalam hari per level baru: level 1 tiga hari, dan seterusnya. */
export const REVIEW_INTERVALS = [1, 3, 7, 14];
/** Level tertinggi, selalu indeks terakhir interval (bukan angka terpisah). */
export const REVIEW_MAX_LEVEL = REVIEW_INTERVALS.length - 1;
/** Latihan dianggap sulit setelah gagal berurutan sebanyak ini. */
export const EXERCISE_FAIL_THRESHOLD = 3;

export type ReviewKind = "quiz" | "exercise";

export type ReviewItem = {
  /** "quiz:pathId/lessonId:indeksSoal" atau "exercise:pathId/lessonId". */
  id: string;
  kind: ReviewKind;
  /** Kunci "pathId/lessonId". */
  lessonKey: string;
  /** Indeks soal kuis, null untuk butir tingkat pelajaran. */
  questionIndex: number | null;
  /** 0 baru, naik tiap jawaban benar di sesi ulang, maksimal 3. */
  level: number;
  /** Tanggal jatuh tempo, YYYY-MM-DD. */
  due: string;
  /** Tanggal butir dibuat, YYYY-MM-DD. */
  createdAt: string;
  /** Hasil terakhir yang dicatat untuk butir ini. */
  lastResult: "wrong" | "right" | null;
};

export type ReviewState = {
  items: ReviewItem[];
  /** Gagal latihan berurutan per pelajaran, direset saat lolos. */
  exerciseFails: Record<string, number>;
};

/** Tanggal hari ini sebagai YYYY-MM-DD, di zona lokal perangkat. */
export function todayStr(date: Date = new Date()): string {
  return todayLocalKey(date);
}

/** Tambah hari ke tanggal YYYY-MM-DD, dihitung di kalender lokal. */
export function addDays(dateStr: string, days: number): string {
  return addDaysLocal(dateStr, days);
}

/** Selisih hari dari a ke b (b - a), bisa negatif. */
export function daysBetween(a: string, b: string): number {
  return daysBetweenLocal(a, b);
}

export function emptyReview(): ReviewState {
  return { items: [], exerciseFails: {} };
}

export function quizItemId(lessonKey: string, questionIndex: number): string {
  return `quiz:${lessonKey}:${questionIndex}`;
}

export function exerciseItemId(lessonKey: string): string {
  return `exercise:${lessonKey}`;
}

/** Pecah kunci "pathId/lessonId" jadi bagiannya, null kalau tidak valid. */
export function parseLessonKey(
  lessonKey: string,
): { pathId: string; lessonId: string } | null {
  const parts = lessonKey.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { pathId: parts[0], lessonId: parts[1] };
}

function normalizeItem(raw: unknown): ReviewItem | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || !r.id) return null;
  if (r.kind !== "quiz" && r.kind !== "exercise") return null;
  if (typeof r.lessonKey !== "string" || !parseLessonKey(r.lessonKey)) {
    return null;
  }
  if (r.kind === "quiz") {
    if (typeof r.questionIndex !== "number" || r.questionIndex < 0) return null;
  } else if (r.questionIndex !== null) {
    return null;
  }
  if (!isDateStr(r.due) || !isDateStr(r.createdAt)) return null;
  const level = typeof r.level === "number" ? Math.floor(r.level) : 0;
  return {
    id: r.id,
    kind: r.kind,
    lessonKey: r.lessonKey,
    questionIndex: r.kind === "quiz" ? (r.questionIndex as number) : null,
    level: Math.min(REVIEW_MAX_LEVEL, Math.max(0, level)),
    due: r.due,
    createdAt: r.createdAt,
    lastResult: r.lastResult === "right" || r.lastResult === "wrong" ? r.lastResult : null,
  };
}

/** Bersihkan data simpanan yang rusak atau dari versi lama. */
export function normalizeReview(raw: unknown): ReviewState {
  if (typeof raw !== "object" || raw === null) return emptyReview();
  const r = raw as Record<string, unknown>;
  const seen = new Set<string>();
  const items: ReviewItem[] = [];
  if (Array.isArray(r.items)) {
    for (const entry of r.items) {
      const item = normalizeItem(entry);
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }
  const exerciseFails: Record<string, number> = {};
  if (typeof r.exerciseFails === "object" && r.exerciseFails !== null) {
    for (const [key, value] of Object.entries(
      r.exerciseFails as Record<string, unknown>,
    )) {
      if (!parseLessonKey(key)) continue;
      const n = typeof value === "number" ? Math.floor(value) : 0;
      if (n > 0) exerciseFails[key] = n;
    }
  }
  return { items, exerciseFails };
}

export function loadReview(): ReviewState {
  if (typeof window === "undefined") return emptyReview();
  try {
    const raw = window.localStorage.getItem(REVIEW_KEY);
    if (!raw) return emptyReview();
    return normalizeReview(JSON.parse(raw) as unknown);
  } catch {
    return emptyReview();
  }
}

export function saveReview(state: ReviewState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REVIEW_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, sesi ini tetap jalan.
  }
}

/**
 * Catat soal kuis yang dijawab salah. Butir baru mulai level 0 dan
 * jatuh tempo besok. Kalau butirnya sudah ada, jadwal diulang dari
 * awal karena ini kelalaian baru, bukan perpanjangan yang lama.
 */
export function recordQuizWrong(
  state: ReviewState,
  lessonKey: string,
  questionIndex: number,
  today: string = todayStr(),
): ReviewState {
  if (!parseLessonKey(lessonKey) || questionIndex < 0) return state;
  // Tolak indeks di luar jumlah soal kuis pelajaran itu.
  const parsed = parseLessonKey(lessonKey);
  const quizLength = parsed
    ? (getLesson(parsed.pathId, parsed.lessonId)?.lesson.quiz?.length ?? 0)
    : 0;
  if (questionIndex >= quizLength) return state;
  const id = quizItemId(lessonKey, questionIndex);
  const existing = state.items.find((item) => item.id === id);
  const item: ReviewItem = {
    id,
    kind: "quiz",
    lessonKey,
    questionIndex,
    level: 0,
    due: addDays(today, REVIEW_INTERVALS[0]),
    createdAt: existing?.createdAt ?? today,
    lastResult: "wrong",
  };
  return {
    ...state,
    items: existing
      ? state.items.map((entry) => (entry.id === id ? item : entry))
      : [...state.items, item],
  };
}

/**
 * Catat satu kali gagal menjalankan latihan. Baru setelah gagal
 * berurutan sebanyak EXERCISE_FAIL_THRESHOLD, pelajaran masuk daftar
 * ulang sebagai butir tingkat pelajaran. Gagal sekali dua kali saat
 * mencoba-coba itu wajar dan tidak dicatat sebagai butir.
 */
export function recordExerciseFail(
  state: ReviewState,
  lessonKey: string,
  today: string = todayStr(),
): ReviewState {
  if (!parseLessonKey(lessonKey)) return state;
  const fails = (state.exerciseFails[lessonKey] ?? 0) + 1;
  const exerciseFails = { ...state.exerciseFails, [lessonKey]: fails };
  const id = exerciseItemId(lessonKey);
  const existing = state.items.find((item) => item.id === id);
  if (fails < EXERCISE_FAIL_THRESHOLD) {
    return { ...state, exerciseFails };
  }
  if (existing) {
    // Gagal lagi setelah butir sudah ada: jadwal diulang dari awal dan
    // hasil terakhir diperbarui, sebelumnya butir lama dibiarkan apa adanya.
    const updated: ReviewItem = {
      ...existing,
      level: 0,
      due: addDays(today, REVIEW_INTERVALS[0]),
      lastResult: "wrong",
    };
    return {
      items: state.items.map((item) => (item.id === id ? updated : item)),
      exerciseFails,
    };
  }
  const item: ReviewItem = {
    id,
    kind: "exercise",
    lessonKey,
    questionIndex: null,
    level: 0,
    due: addDays(today, REVIEW_INTERVALS[0]),
    createdAt: today,
    lastResult: "wrong",
  };
  return { items: [...state.items, item], exerciseFails };
}

/** Latihan lolos: hapus butir tingkat pelajaran dan hitungan gagalnya. */
export function recordExercisePass(
  state: ReviewState,
  lessonKey: string,
): ReviewState {
  const id = exerciseItemId(lessonKey);
  const exerciseFails = { ...state.exerciseFails };
  delete exerciseFails[lessonKey];
  return {
    items: state.items.filter((item) => item.id !== id),
    exerciseFails,
  };
}

/**
 * Jawab satu butir di sesi ulang. Benar: level naik satu (maksimal 3)
 * dan jatuh tempo mundur sejauh interval level baru. Salah: level
 * kembali 0 dan muncul lagi besok.
 */
export function answerReview(
  state: ReviewState,
  id: string,
  correct: boolean,
  today: string = todayStr(),
): { state: ReviewState; item: ReviewItem | null } {
  const existing = state.items.find((item) => item.id === id);
  if (!existing) return { state, item: null };
  const level = correct
    ? Math.min(REVIEW_MAX_LEVEL, existing.level + 1)
    : 0;
  const item: ReviewItem = {
    ...existing,
    level,
    due: addDays(today, REVIEW_INTERVALS[level]),
    lastResult: correct ? "right" : "wrong",
  };
  return {
    state: {
      ...state,
      items: state.items.map((entry) => (entry.id === id ? item : entry)),
    },
    item,
  };
}

/** Butir yang sudah jatuh tempo, paling lama dulu, maksimal 5. */
export function dueItems(
  state: ReviewState,
  today: string = todayStr(),
): ReviewItem[] {
  return state.items
    .filter((item) => item.due <= today)
    .sort(
      (a, b) =>
        a.due.localeCompare(b.due) ||
        a.level - b.level ||
        a.createdAt.localeCompare(b.createdAt),
    )
    .slice(0, REVIEW_MAX_DUE);
}

/** Butir yang belum jatuh tempo, paling dekat dulu. */
export function upcomingItems(
  state: ReviewState,
  today: string = todayStr(),
): ReviewItem[] {
  return state.items
    .filter((item) => item.due > today)
    .sort((a, b) => a.due.localeCompare(b.due));
}

/** Jatuh tempo terdekat berikutnya dan jumlah butirnya, null kalau kosong. */
export function nextDueInfo(
  state: ReviewState,
  today: string = todayStr(),
): { due: string; count: number } | null {
  const upcoming = upcomingItems(state, today);
  if (upcoming.length === 0) return null;
  const due = upcoming[0].due;
  return { due, count: upcoming.filter((item) => item.due === due).length };
}

/** Label kapan butir jatuh tempo, untuk kartu. */
export function dueLabel(due: string, today: string = todayStr()): string {
  const diff = daysBetween(today, due);
  if (diff < 0) return `Terlewat ${-diff} hari`;
  if (diff === 0) return "Jatuh tempo hari ini";
  if (diff === 1) return "Jatuh tempo besok";
  return `Jatuh tempo dalam ${diff} hari`;
}

/** Label kapan butir muncul lagi setelah dijawab di sesi ulang. */
export function nextReviewLabel(
  item: ReviewItem,
  today: string = todayStr(),
): string {
  const diff = daysBetween(today, item.due);
  if (diff <= 0) return "Muncul lagi hari ini";
  if (diff === 1) return "Muncul lagi besok";
  return `Muncul lagi dalam ${diff} hari`;
}

/** Helper perangkat: catat soal kuis yang dijawab salah. */
export function recordQuizWrongNow(
  lessonKey: string,
  questionIndex: number,
): void {
  saveReview(recordQuizWrong(loadReview(), lessonKey, questionIndex));
}

/** Helper perangkat: catat satu kali gagal menjalankan latihan. */
export function recordExerciseFailNow(lessonKey: string): void {
  saveReview(recordExerciseFail(loadReview(), lessonKey));
}

/** Helper perangkat: latihan lolos, hapus butir tingkat pelajaran. */
export function recordExercisePassNow(lessonKey: string): void {
  saveReview(recordExercisePass(loadReview(), lessonKey));
}

/** Helper perangkat: jawab butir di sesi ulang, kembalikan butir baru. */
export function answerReviewNow(
  id: string,
  correct: boolean,
): ReviewItem | null {
  const { state, item } = answerReview(loadReview(), id, correct);
  saveReview(state);
  return item;
}
