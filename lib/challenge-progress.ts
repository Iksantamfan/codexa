import { CHALLENGES } from "./challenges";

/**
 * Hasil tantangan tersimpan di perangkat, dipakai juga saat belum masuk
 * atau sinkronisasi ke akun gagal. Kunci memakai id tantangan.
 * XP tantangan dihitung terpisah dari XP pelajaran (yang diatur
 * lib/progress.ts), karena sumber kebenarannya beda: tabel
 * challenge_submissions di Supabase.
 */

export type ChallengeResult = {
  passed: boolean;
  passedTests: number;
  totalTests: number;
  code: string;
  at: string;
};

const KEY = "codexa-challenges-v1";

/** Validasi satu entri hasil tantangan dari simpanan luar. */
function isChallengeResult(value: unknown): value is ChallengeResult {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.passed === "boolean" &&
    typeof v.passedTests === "number" &&
    Number.isFinite(v.passedTests) &&
    typeof v.totalTests === "number" &&
    Number.isFinite(v.totalTests) &&
    typeof v.code === "string" &&
    typeof v.at === "string"
  );
}

function loadAll(): Record<string, ChallengeResult> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const out: Record<string, ChallengeResult> = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (isChallengeResult(value)) out[id] = value;
    }
    return out;
  } catch {
    return {};
  }
}

function saveAll(all: Record<string, ChallengeResult>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Penyimpanan tidak tersedia, hasil sesi ini tetap tampil.
  }
}

export function loadChallengeResult(id: string): ChallengeResult | null {
  return loadAll()[id] ?? null;
}

export function saveChallengeResult(id: string, result: ChallengeResult): void {
  const all = loadAll();
  const prev = all[id];
  // Hasil lolos tidak pernah ditimpa hasil gagal.
  if (prev && prev.passed && !result.passed) return;
  all[id] = result;
  saveAll(all);
}

export function completedChallengeIds(): string[] {
  return Object.entries(loadAll())
    .filter(([, r]) => r.passed)
    .map(([id]) => id);
}

export function challengeXp(): number {
  const done = new Set(completedChallengeIds());
  return CHALLENGES.filter((c) => done.has(c.id)).reduce(
    (sum, c) => sum + c.xp,
    0,
  );
}
