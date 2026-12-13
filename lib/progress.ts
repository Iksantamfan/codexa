import { PATHS, totalLessons } from "./curriculum";
import { localDateKey } from "./date";
import {
  defaultGoalState,
  mergeDailyCounts,
  mergeGoalStates,
  normalizeDailyCounts,
  normalizeGoalState,
  type DailyCounts,
  type GoalState,
} from "./daily-goal";

export type ProgressState = {
  completed: string[]; // kunci "pathId/lessonId"
  activity: string[]; // tanggal ISO YYYY-MM-DD saat belajar
  xp: number;
  /** Pelajaran selesai per tanggal, untuk target harian. */
  daily: DailyCounts;
  /** Target harian + saldo freeze. */
  goal: GoalState;
};

export const XP_PER_LESSON = 10;

const KEY = "codexa-progress-v1";

/** Kunci terpisah untuk progres tamu, supaya tidak tercampur dengan
 * progres akun di perangkat yang sama. */
const GUEST_KEY = "codexa-guest-progress-v1";

/** Kunci pelajaran yang benar-benar ada di kurikulum, untuk menolak
 * data simpanan yang ditulis tangan (misal kunci fiktif untuk menaikkan XP). */
const VALID_LESSON_KEYS = new Set(
  PATHS.flatMap((p) => p.lessons.map((l) => `${p.id}/${l.id}`)),
);

/** XP selalu dihitung ulang dari pelajaran selesai, bukan dari nilai
 * simpanan: nilai yang tersimpan tidak pernah dipercaya. */
function xpFromCompleted(completed: string[]): number {
  return completed.length * XP_PER_LESSON;
}

function loadFromKey(key: string): ProgressState {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as ProgressState;
    if (!Array.isArray(parsed.completed) || !Array.isArray(parsed.activity)) {
      return emptyProgress();
    }
    // Tolak nilai mustahil: kunci di luar kurikulum, duplikat, dan
    // hitungan harian di atas jumlah pelajaran yang ada.
    const completed = Array.from(
      new Set(
        parsed.completed.filter(
          (c): c is string =>
            typeof c === "string" && VALID_LESSON_KEYS.has(c),
        ),
      ),
    );
    const activity = Array.from(
      new Set(
        parsed.activity.filter(
          (d): d is string =>
            typeof d === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(d) &&
            !Number.isNaN(Date.parse(`${d}T00:00:00`)),
        ),
      ),
    );
    const daily = normalizeDailyCounts(parsed.daily);
    const maxPerDay = Math.max(1, totalLessons());
    for (const day of Object.keys(daily)) {
      if (daily[day] > maxPerDay) daily[day] = maxPerDay;
    }
    return {
      completed,
      activity,
      xp: xpFromCompleted(completed),
      // Data lama belum punya field ini, kembali ke default.
      daily,
      goal: normalizeGoalState(parsed.goal),
    };
  } catch {
    return emptyProgress();
  }
}

function saveToKey(key: string, state: ProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, progres sesi ini tidak tersimpan.
  }
}

function todayKey(date: Date = new Date()): string {
  return localDateKey(date);
}

export function emptyProgress(): ProgressState {
  return { completed: [], activity: [], xp: 0, daily: {}, goal: defaultGoalState() };
}

export function lessonKey(pathId: string, lessonId: string): string {
  return `${pathId}/${lessonId}`;
}

export function loadProgress(): ProgressState {
  return loadFromKey(KEY);
}

export function saveProgress(state: ProgressState): void {
  saveToKey(KEY, state);
}

/** Muat progres tamu dari kunci tamu. */
export function loadGuestProgress(): ProgressState {
  return loadFromKey(GUEST_KEY);
}

/** Simpan progres tamu ke kunci tamu. */
export function saveGuestProgress(state: ProgressState): void {
  saveToKey(GUEST_KEY, state);
}

/** Hapus progres tamu setelah dipindahkan ke akun. */
export function clearGuestProgress(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_KEY);
  } catch {
    // Abaikan.
  }
}

/** Gabung dua progres tanpa menimpa: gabungan pelajaran selesai dan
 * hari aktif, XP dihitung ulang dari jumlah pelajaran. Hitungan harian
 * diambil nilai terbesar per tanggal, state target + freeze digabung. */
export function mergeProgressStates(
  a: { completed: string[]; activity: string[]; daily?: DailyCounts; goal?: GoalState | null },
  b: { completed: string[]; activity: string[]; daily?: DailyCounts; goal?: GoalState | null },
): ProgressState {
  const completed = Array.from(new Set([...a.completed, ...b.completed]));
  const activity = Array.from(new Set([...a.activity, ...b.activity]));
  return {
    completed,
    activity,
    xp: completed.length * XP_PER_LESSON,
    daily: mergeDailyCounts(
      normalizeDailyCounts(a.daily),
      normalizeDailyCounts(b.daily),
    ),
    goal: mergeGoalStates(
      normalizeGoalState(a.goal),
      normalizeGoalState(b.goal),
    ),
  };
}

export function isCompleted(state: ProgressState, pathId: string, lessonId: string): boolean {
  return state.completed.includes(lessonKey(pathId, lessonId));
}

export function markCompleted(
  state: ProgressState,
  pathId: string,
  lessonId: string,
): ProgressState {
  const key = lessonKey(pathId, lessonId);
  if (state.completed.includes(key)) return state;
  const today = todayKey();
  const completed = [...state.completed, key];
  return {
    completed,
    activity: state.activity.includes(today) ? state.activity : [...state.activity, today],
    xp: xpFromCompleted(completed),
    daily: { ...state.daily, [today]: (state.daily[today] ?? 0) + 1 },
    goal: state.goal,
  };
}

export function markUncompleted(
  state: ProgressState,
  pathId: string,
  lessonId: string,
): ProgressState {
  const key = lessonKey(pathId, lessonId);
  if (!state.completed.includes(key)) return state;
  const completed = state.completed.filter((c) => c !== key);
  // Kurangi hitungan harian hari ini kalau masih ada: sebelumnya
  // markCompleted menaikkan daily tapi markUncompleted tidak
  // menurunkannya, jadi toggle bolak-balik bisa mem-farm target harian.
  // Pelajaran yang diselesaikan di hari lain tidak mengubah daily hari
  // ini, karena hitungan hari itu sudah 0 pada umumnya.
  const today = todayKey();
  const todayCount = state.daily[today] ?? 0;
  const daily =
    todayCount > 0
      ? todayCount > 1
        ? { ...state.daily, [today]: todayCount - 1 }
        : Object.fromEntries(
            Object.entries(state.daily).filter(([d]) => d !== today),
          )
      : state.daily;
  return {
    ...state,
    completed,
    xp: xpFromCompleted(completed),
    daily,
  };
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export function xpIntoLevel(xp: number): number {
  return xp % 100;
}

/** Hitung streak harian berurutan sampai hari ini atau kemarin. */
export function computeStreak(activity: string[], refDate: Date = new Date()): number {
  if (activity.length === 0) return 0;
  const days = new Set(activity);
  let streak = 0;
  const cursor = new Date(refDate);
  // Streak dihitung dari hari ini, atau dari kemarin kalau hari ini belum ada aktivitas.
  if (!days.has(todayKey(refDate))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function completedCount(state: ProgressState): number {
  return state.completed.length;
}

export function overallPercent(state: ProgressState): number {
  const total = totalLessons();
  if (total === 0) return 0;
  return Math.round((state.completed.length / total) * 100);
}

export function pathPercent(state: ProgressState, pathId: string): number {
  const path = PATHS.find((p) => p.id === pathId);
  if (!path || path.lessons.length === 0) return 0;
  const done = path.lessons.filter((l) => isCompleted(state, pathId, l.id)).length;
  return Math.round((done / path.lessons.length) * 100);
}

export function pathCompletedCount(state: ProgressState, pathId: string): number {
  const path = PATHS.find((p) => p.id === pathId);
  if (!path) return 0;
  return path.lessons.filter((l) => isCompleted(state, pathId, l.id)).length;
}

/** Pelajaran berikutnya yang belum selesai, mengikuti urutan kurikulum. */
export function nextLesson(
  state: ProgressState,
): { pathId: string; lessonId: string } | null {
  for (const path of PATHS) {
    for (const lesson of path.lessons) {
      if (!isCompleted(state, path.id, lesson.id)) {
        return { pathId: path.id, lessonId: lesson.id };
      }
    }
  }
  return null;
}
