/**
 * Target harian ringan + streak freeze (Fitur Argon 7).
 *
 * Semua fungsi di file ini murni: tidak menyentuh localStorage, Supabase,
 * atau tanggal sistem kecuali lewat argumen. Aturan yang dipakai:
 *
 * - Target harian default 1 pelajaran, bisa diubah 1-3.
 * - Satu hari dihitung "tercapai" kalau pelajaran yang selesai hari itu
 *   mencapai target. Streak dihitung dari hari-hari yang tercapai saja.
 * - Freeze: 1 freeze didapat tiap streak mencapai kelipatan 7 hari,
 *   maksimal 2 freeze disimpan. Kalau satu hari terlewat dan masih ada
 *   freeze, freeze otomatis terpakai, hari itu dianggap tertutup dan
 *   streak lanjut. Freeze yang sudah terpakai tidak kembali.
 * - Hari ini masih berjalan: kalau target hari ini belum tercapai, freeze
 *   tidak dipakai untuk hari ini. Freeze hanya menutup hari yang sudah
 *   lewat.
 */

import { localDateKey, parseLocalDate } from "@/lib/date";

export const DEFAULT_DAILY_GOAL = 1;
export const MIN_DAILY_GOAL = 1;
export const MAX_DAILY_GOAL = 3;

/** 1 freeze tiap kelipatan hari streak ini. */
export const FREEZE_EARN_EVERY_DAYS = 7;
/** Saldo freeze maksimal yang bisa disimpan. */
export const MAX_FREEZES = 2;

export type GoalState = {
  /** Target pelajaran per hari, 1-3. */
  goal: number;
  /** Saldo freeze tersedia, 0-2. */
  freezes: number;
  /** Tanggal YYYY-MM-DD yang sudah ditutup freeze. */
  freezeUsed: string[];
  /** Kelipatan 7 tertinggi yang sudah memberi freeze. */
  freezeMilestone: number;
};

export type DailyCounts = Record<string, number>;

export type DailyEvaluation = {
  /** Hari beruntun yang targetnya tercapai (termasuk hari yang ditutup freeze). */
  streak: number;
  /** Pelajaran selesai hari ini. */
  todayCount: number;
  /** Target hari ini. */
  todayGoal: number;
  /** Target hari ini sudah tercapai. */
  todayMet: boolean;
  /** Saldo freeze setelah evaluasi. */
  freezes: number;
  /** Semua tanggal yang pernah ditutup freeze, setelah evaluasi. */
  freezeUsed: string[];
  /** Tanggal yang baru ditutup freeze oleh evaluasi ini. */
  newlyFrozen: string[];
  /** Tanggal dalam streak berjalan yang ditutup freeze. */
  frozenInStreak: string[];
  /** Streak berjalan masih hidup berkat freeze. */
  savedByFreeze: boolean;
  /** Kemarin terlewat tapi diselamatkan freeze. */
  savedYesterday: boolean;
  /** State target + freeze terbaru, siap disimpan. */
  goalState: GoalState;
};

export function defaultGoalState(): GoalState {
  return {
    goal: DEFAULT_DAILY_GOAL,
    freezes: 0,
    freezeUsed: [],
    freezeMilestone: 0,
  };
}

export function clampGoal(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DAILY_GOAL;
  return Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.floor(value)));
}

function clampFreezes(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_FREEZES, Math.max(0, Math.floor(value)));
}

/** Normalisasi state target + freeze dari penyimpanan, aman untuk data lama
 * yang belum punya field ini (kembali ke default). */
export function normalizeGoalState(raw: unknown): GoalState {
  const base = defaultGoalState();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<GoalState>;
  const freezeUsed = Array.isArray(r.freezeUsed)
    ? r.freezeUsed.filter((d): d is string => typeof d === "string")
    : [];
  return {
    goal: clampGoal(typeof r.goal === "number" ? r.goal : base.goal),
    freezes: clampFreezes(typeof r.freezes === "number" ? r.freezes : base.freezes),
    freezeUsed: Array.from(new Set(freezeUsed)).sort(),
    freezeMilestone:
      typeof r.freezeMilestone === "number" && r.freezeMilestone >= 0
        ? Math.floor(r.freezeMilestone)
        : 0,
  };
}

/** Normalisasi hitungan harian dari penyimpanan. */
export function normalizeDailyCounts(raw: unknown): DailyCounts {
  if (!raw || typeof raw !== "object") return {};
  const out: DailyCounts = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
      out[key] = Math.floor(value);
    }
  }
  return out;
}

export function dayKey(date: Date): string {
  return localDateKey(date);
}

export function targetMetOn(
  day: string,
  daily: DailyCounts,
  goal: number,
): boolean {
  return (daily[day] ?? 0) >= goal;
}

function goalStateChanged(a: GoalState, b: GoalState): boolean {
  return (
    a.goal !== b.goal ||
    a.freezes !== b.freezes ||
    a.freezeMilestone !== b.freezeMilestone ||
    a.freezeUsed.length !== b.freezeUsed.length ||
    a.freezeUsed.some((d, i) => d !== b.freezeUsed[i])
  );
}

export { goalStateChanged };

/**
 * Hitung streak, saldo freeze, dan freeze yang terpakai dari hitungan
 * harian dan state sebelumnya. Idempotent: evaluasi ulang dengan
 * goalState hasil evaluasi ini memberi hasil yang sama.
 *
 * Simulasi berjalan maju, hari demi hari, dari hari aktif paling awal
 * sampai tanggal acuan. Ini penting: freeze dihabiskan dalam urutan
 * kronologis, sama seperti streak dievaluasi tiap hari. Jalan mundur
 * dari hari ini akan menghabiskan freeze untuk bolong yang paling baru
 * dulu, padahal freeze itu sudah terpakai untuk bolong yang lebih lama,
 * dan bisa menyambung dua run yang sebenarnya sudah putus.
 */
export function evaluateDailyGoal(
  daily: DailyCounts,
  prev: GoalState,
  refDate: Date = new Date(),
): DailyEvaluation {
  const goal = clampGoal(prev.goal);
  const today = dayKey(refDate);
  const todayCount = daily[today] ?? 0;
  const todayMet = todayCount >= goal;

  // Freeze yang sudah terpakai tidak ikut menentukan awal simulasi:
  // earliest hanya dari hari yang benar-benar ada hitungan belajarnya.
  // Sebelumnya freezeUsed ikut dihitung, jadi freeze untuk hari yang
  // tidak relevan bisa menggeser awal simulasi dan hasilnya tidak
  // idempotent.
  const dailyKeys = Object.keys(daily);
  if (dailyKeys.length === 0) {
    return {
      streak: 0,
      todayCount,
      todayGoal: goal,
      todayMet,
      freezes: clampFreezes(prev.freezes),
      freezeUsed: [...prev.freezeUsed].sort(),
      newlyFrozen: [],
      frozenInStreak: [],
      savedByFreeze: false,
      savedYesterday: false,
      goalState: normalizeGoalState(prev),
    };
  }

  // Mulai simulasi dari hari paling awal yang tercatat, dibatasi 10 tahun
  // ke belakang supaya tidak pernah jalan tanpa batas.
  const earliest = dailyKeys.sort()[0];
  const start = parseLocalDate(earliest) ?? new Date(refDate);
  const floor = new Date(refDate);
  floor.setDate(floor.getDate() - 3660);
  if (start < floor) start.setTime(floor.getTime());

  let streak = 0;
  let freezes = clampFreezes(prev.freezes);
  const used = new Set(prev.freezeUsed);
  const newlyFrozen: string[] = [];
  let frozenInStreak: string[] = [];
  let freezeMilestone = prev.freezeMilestone;
  // Run hanya dimulai oleh hari yang targetnya tercapai; hari yang
  // ditutup freeze sebelum run apa pun tidak ikut dihitung.
  let runStarted = false;

  const cursor = new Date(start);
  while (cursor <= refDate) {
    const key = dayKey(cursor);
    const isToday = key === today;
    if (targetMetOn(key, daily, goal)) {
      streak += 1;
      runStarted = true;
      // Freeze baru: 1 tiap kelipatan 7 hari streak, maksimal 2 disimpan.
      // Milestone hanya maju saat freeze benar-benar diberikan, supaya
      // jatah yang tertahan batas maksimal tidak hilang.
      while (
        streak >= freezeMilestone + FREEZE_EARN_EVERY_DAYS &&
        freezes < MAX_FREEZES
      ) {
        freezes += 1;
        freezeMilestone += FREEZE_EARN_EVERY_DAYS;
      }
    } else if (isToday) {
      // Hari ini masih berjalan: tidak memutus streak, tidak memakai freeze.
    } else if (!runStarted) {
      // Belum ada run, hari yang terlewat di sini bukan bagian streak.
    } else if (used.has(key)) {
      // Hari ini sudah ditutup freeze pada evaluasi sebelumnya.
      streak += 1;
      frozenInStreak.push(key);
    } else if (freezes > 0) {
      freezes -= 1;
      used.add(key);
      newlyFrozen.push(key);
      frozenInStreak.push(key);
      streak += 1;
    } else {
      // Streak putus, run baru mulai dari nol.
      streak = 0;
      frozenInStreak = [];
      runStarted = false;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const freezeUsed = Array.from(used).sort();
  const yesterday = new Date(refDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const savedYesterday = frozenInStreak.includes(dayKey(yesterday));

  return {
    streak,
    todayCount,
    todayGoal: goal,
    todayMet,
    freezes,
    freezeUsed,
    newlyFrozen,
    frozenInStreak,
    savedByFreeze: frozenInStreak.length > 0,
    savedYesterday,
    goalState: {
      goal,
      freezes,
      freezeUsed,
      freezeMilestone,
    },
  };
}

/** Gabung dua hitungan harian: ambil nilai terbesar per tanggal supaya
 * pelajaran yang sama tidak terhitung dua kali antar perangkat. */
export function mergeDailyCounts(
  a: DailyCounts,
  b: DailyCounts,
): DailyCounts {
  const out: DailyCounts = { ...a };
  for (const [key, value] of Object.entries(b)) {
    out[key] = Math.max(out[key] ?? 0, value);
  }
  return out;
}

/** Gabung dua state target + freeze: target diambil yang paling ambisius,
 * saldo freeze dan milestone diambil yang terbesar, tanggal freeze yang
 * sudah dipakai digabung. */
export function mergeGoalStates(a: GoalState, b: GoalState): GoalState {
  return normalizeGoalState({
    goal: Math.max(clampGoal(a.goal), clampGoal(b.goal)),
    freezes: Math.max(a.freezes, b.freezes),
    freezeUsed: Array.from(new Set([...a.freezeUsed, ...b.freezeUsed])),
    freezeMilestone: Math.max(a.freezeMilestone, b.freezeMilestone),
  });
}
