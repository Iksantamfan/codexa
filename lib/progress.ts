import { PATHS, totalLessons } from "./curriculum";

export type ProgressState = {
  completed: string[]; // kunci "pathId/lessonId"
  activity: string[]; // tanggal ISO YYYY-MM-DD saat belajar
  xp: number;
};

export const XP_PER_LESSON = 10;

const KEY = "codexa-progress-v1";

function todayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function emptyProgress(): ProgressState {
  return { completed: [], activity: [], xp: 0 };
}

export function lessonKey(pathId: string, lessonId: string): string {
  return `${pathId}/${lessonId}`;
}

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as ProgressState;
    if (!Array.isArray(parsed.completed) || !Array.isArray(parsed.activity)) {
      return emptyProgress();
    }
    return {
      completed: parsed.completed,
      activity: parsed.activity,
      xp: typeof parsed.xp === "number" ? parsed.xp : parsed.completed.length * XP_PER_LESSON,
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau tidak tersedia, progres sesi ini tidak tersimpan.
  }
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
  return {
    completed: [...state.completed, key],
    activity: state.activity.includes(today) ? state.activity : [...state.activity, today],
    xp: state.xp + XP_PER_LESSON,
  };
}

export function markUncompleted(
  state: ProgressState,
  pathId: string,
  lessonId: string,
): ProgressState {
  const key = lessonKey(pathId, lessonId);
  return {
    ...state,
    completed: state.completed.filter((c) => c !== key),
    xp: Math.max(0, state.xp - XP_PER_LESSON),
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
  while (days.has(cursor.toISOString().slice(0, 10))) {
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
