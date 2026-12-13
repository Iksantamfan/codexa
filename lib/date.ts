/**
 * Tanggal zona lokal (lib/date.ts).
 *
 * Sebelumnya hampir semua modul memakai `toISOString().slice(0, 10)`,
 * yaitu tanggal UTC. Untuk pengguna di WIB itu bergeser 7 jam: jam
 * 01:00-06:59 WIB tercatat sebagai hari kemarin, streak dan target
 * harian ikut bergeser. Semua helper di sini memakai kalender lokal
 * perangkat (getFullYear/getMonth/getDate), jadi "hari ini" sama
 * dengan yang dilihat pengguna di jam perangkatnya.
 *
 * Tanggal disimpan tetap sebagai string YYYY-MM-DD, supaya format
 * simpanan lama di localStorage tidak berubah.
 *
 * File ini murni (tanpa import React) karena diimpor juga oleh kode
 * server (proxy/middleware, layout). Hook `useClientDate` tinggal di
 * lib/useClientDate.ts yang terpisah dan bertanda "use client".
 */

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** YYYY-MM-DD valid dan benar-benar tanggal kalender yang ada. */
export function isDateStr(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Kunci tanggal lokal YYYY-MM-DD dari sebuah Date. */
export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Alias yang lebih eksplisit: tanggal hari ini di zona lokal. */
export function todayLocalKey(date: Date = new Date()): string {
  return localDateKey(date);
}

/** Date tengah malam lokal dari string YYYY-MM-DD, null kalau tidak valid. */
export function parseLocalDate(dateStr: string): Date | null {
  if (!isDateStr(dateStr)) return null;
  const m = DATE_RE.exec(dateStr);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** Tambah hari ke tanggal YYYY-MM-DD, dihitung di kalender lokal. */
export function addDaysLocal(dateStr: string, days: number): string {
  const base = parseLocalDate(dateStr);
  if (!base) return dateStr;
  base.setDate(base.getDate() + days);
  return localDateKey(base);
}

/** Selisih hari dari a ke b (b - a), bisa negatif, 0 kalau tidak valid. */
export function daysBetweenLocal(a: string, b: string): number {
  const tA = parseLocalDate(a);
  const tB = parseLocalDate(b);
  if (!tA || !tB) return 0;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((tB.getTime() - tA.getTime()) / msPerDay);
}

/** Senin minggu ini sebagai YYYY-MM-DD, dihitung di kalender lokal. */
export function weekMondayLocal(today: string = todayLocalKey()): string {
  const base = parseLocalDate(today);
  if (!base) return today;
  const back = (base.getDay() + 6) % 7;
  base.setDate(base.getDate() - back);
  return localDateKey(base);
}
