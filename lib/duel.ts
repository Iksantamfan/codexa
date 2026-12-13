import { CHALLENGES, type Challenge } from "./challenges";

/**
 * Duel Kode 1 lawan 1 (Opus no 5).
 * Dua pengguna bergabung dengan kode undangan 6 karakter, mengerjakan
 * soal tantangan yang sama, dan yang pertama lolos semua test menang.
 *
 * Batasan teknis yang jujur: Codexa tidak punya server realtime.
 * Status lawan diperbarui dengan polling Supabase tiap 3 detik
 * (DUEL_POLL_MS), jadi papan skor bisa tertinggal beberapa detik dari
 * kejadian sebenarnya. Pemenang ditentukan di server berdasarkan siapa
 * yang lolos duluan (passed_at), bukan dari siapa yang tampil duluan
 * di layar. Soal duel memakai tantangan yang sudah ada, level Pemula
 * dan Menengah saja, supaya duel selesai dalam hitungan menit.
 */

export type DuelStatus = "waiting" | "playing" | "finished" | "cancelled";

export type DuelRow = {
  id: string;
  code: string;
  challenge_id: string;
  host_id: string;
  host_name: string;
  guest_id: string | null;
  guest_name: string;
  status: DuelStatus;
  host_passed: boolean;
  host_passed_tests: number;
  host_passed_at: string | null;
  guest_passed: boolean;
  guest_passed_tests: number;
  guest_passed_at: string | null;
  winner_id: string | null;
  created_at: string;
  started_at: string | null;
};

export const DUEL_POLL_MS = 3000;

/** Duel yang menunggu lawan kedaluwarsa setelah 30 menit tanpa lawan. */
export const DUEL_WAITING_TIMEOUT_MS = 30 * 60 * 1000;

/** Duel yang sedang berlangsung kedaluwarsa setelah 60 menit sejak mulai. */
export const DUEL_PLAYING_TIMEOUT_MS = 60 * 60 * 1000;

export const DUEL_STATUS_LABEL: Record<DuelStatus, string> = {
  waiting: "Menunggu lawan",
  playing: "Berlangsung",
  finished: "Selesai",
  cancelled: "Dibatalkan",
};

/** Alfabet kode undangan: tanpa 0/O dan 1/I supaya tidak tertukar. */
export const DUEL_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const DUEL_CODE_LENGTH = 6;

export function generateDuelCode(
  random: () => number = Math.random,
): string {
  let code = "";
  for (let i = 0; i < DUEL_CODE_LENGTH; i += 1) {
    const index = Math.floor(random() * DUEL_CODE_ALPHABET.length);
    code += DUEL_CODE_ALPHABET[index];
  }
  return code;
}

export function isValidDuelCode(code: string): boolean {
  if (typeof code !== "string") return false;
  const clean = code.trim().toUpperCase();
  if (clean.length !== DUEL_CODE_LENGTH) return false;
  return [...clean].every((ch) => DUEL_CODE_ALPHABET.includes(ch));
}

export function normalizeDuelCode(code: string): string {
  return code.trim().toUpperCase();
}

/** Soal duel: tantangan Pemula dan Menengah yang sudah ada. */
export const DUEL_CHALLENGES: Challenge[] = CHALLENGES.filter(
  (c) => c.level === "pemula" || c.level === "menengah",
);

export function getDuelChallenge(id: string): Challenge | undefined {
  return DUEL_CHALLENGES.find((c) => c.id === id);
}

/** Pilih soal duel secara acak dari 8 soal yang tersedia. */
export function pickDuelChallenge(
  random: () => number = Math.random,
): Challenge {
  const index = Math.floor(random() * DUEL_CHALLENGES.length);
  return DUEL_CHALLENGES[index];
}

export type DuelRole = "host" | "guest" | "spectator";

export function duelRole(duel: DuelRow, userId: string | null): DuelRole | null {
  if (!userId) return null;
  if (duel.host_id === userId) return "host";
  if (duel.guest_id === userId) return "guest";
  return "spectator";
}

export function isDuelParticipant(
  duel: DuelRow,
  userId: string | null,
): boolean {
  const role = duelRole(duel, userId);
  return role === "host" || role === "guest";
}

export function duelOpponentName(duel: DuelRow, userId: string): string {
  return duel.host_id === userId ? duel.guest_name : duel.host_name;
}

export function duelMyProgress(duel: DuelRow, userId: string): {
  passed: boolean;
  passedTests: number;
  passedAt: string | null;
} {
  if (duel.host_id === userId) {
    return {
      passed: duel.host_passed,
      passedTests: duel.host_passed_tests,
      passedAt: duel.host_passed_at,
    };
  }
  return {
    passed: duel.guest_passed,
    passedTests: duel.guest_passed_tests,
    passedAt: duel.guest_passed_at,
  };
}

export function duelOpponentProgress(duel: DuelRow, userId: string): {
  passed: boolean;
  passedTests: number;
  passedAt: string | null;
} {
  if (duel.host_id === userId) {
    return {
      passed: duel.guest_passed,
      passedTests: duel.guest_passed_tests,
      passedAt: duel.guest_passed_at,
    };
  }
  return {
    passed: duel.host_passed,
    passedTests: duel.host_passed_tests,
    passedAt: duel.host_passed_at,
  };
}

/**
 * Tentukan pemenang dari data duel saja (dipakai untuk tampilan).
 * Yang lolos duluan menang; kalau keduanya lolos di waktu yang sama
 * persis, host menang sebagai penentu yang tetap.
 */
export function decideDuelWinner(duel: DuelRow): string | null {
  if (duel.winner_id) return duel.winner_id;
  if (duel.status === "cancelled") return null;
  const hostTime = duel.host_passed ? duel.host_passed_at : null;
  const guestTime = duel.guest_passed ? duel.guest_passed_at : null;
  if (hostTime && guestTime) {
    return guestTime < hostTime ? duel.guest_id : duel.host_id;
  }
  if (hostTime) return duel.host_id;
  if (guestTime) return duel.guest_id;
  return null;
}

export function isDuelExpired(duel: DuelRow, now: Date = new Date()): boolean {
  if (duel.status === "waiting") {
    const created = Date.parse(duel.created_at);
    if (Number.isNaN(created)) return false;
    return now.getTime() - created > DUEL_WAITING_TIMEOUT_MS;
  }
  if (duel.status === "playing") {
    const started = duel.started_at ? Date.parse(duel.started_at) : NaN;
    const base = Number.isNaN(started)
      ? Date.parse(duel.created_at)
      : started;
    if (Number.isNaN(base)) return false;
    return now.getTime() - base > DUEL_PLAYING_TIMEOUT_MS;
  }
  return false;
}

/** Duel masih aktif (menunggu atau berlangsung) dan belum kedaluwarsa. */
export function isDuelActive(duel: DuelRow, now: Date = new Date()): boolean {
  if (duel.status !== "waiting" && duel.status !== "playing") return false;
  return !isDuelExpired(duel, now);
}
