import { BUG_CASES } from "./bug-cases";

/**
 * Hasil Detektif Bug tersimpan di perangkat saja, seperti hasil
 * tantangan lokal (lib/challenge-progress.ts). Tidak ada tabel
 * Supabase baru: kasus bug adalah latihan, bukan tantangan ber-XP
 * resmi, dan tidak perlu sinkronisasi antar perangkat.
 */

const KEY = "codexa-bug-cases-v1";

function loadAll(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function saveAll(all: Record<string, string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Penyimpanan tidak tersedia, hasil sesi ini tetap tampil.
  }
}

export function loadBugCaseSolved(id: string): boolean {
  return loadAll()[id] !== undefined;
}

export function saveBugCaseSolved(id: string): void {
  const all = loadAll();
  if (all[id]) return;
  all[id] = new Date().toISOString();
  saveAll(all);
}

export function completedBugCaseIds(): string[] {
  return Object.keys(loadAll());
}

export function bugCaseXp(): number {
  const done = new Set(completedBugCaseIds());
  return BUG_CASES.filter((c) => done.has(c.id)).reduce(
    (sum, c) => sum + c.xp,
    0,
  );
}
