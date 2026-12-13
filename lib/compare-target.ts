import type { LessonExample } from "./curriculum";
import { escapeForStyleTag } from "./workspace";

/**
 * Overlay Bandingkan Target: lapisan transparan berisi tampilan contoh
 * dari pelajaran yang sama, diletakkan tepat di atas preview hasil kode
 * pengguna supaya selisih posisi, jarak, dan ukuran elemen terlihat.
 *
 * Target berasal dari example.code di kurikulum, bukan gambar baru.
 * Hanya latihan visual (HTML dan CSS) yang bisa dibandingkan; latihan
 * JavaScript output-nya teks console, jadi tidak ada tampilan target.
 */

export type CompareOffset = { x: number; y: number };

/** Seberapa jauh lapisan boleh digeser, dalam piksel. */
export const COMPARE_OFFSET_LIMIT = 64;

/** Langkah geser tiap ketukan tombol panah, dalam piksel. */
export const COMPARE_OFFSET_STEP = 8;

/** Transparansi awal lapisan target, dalam persen. */
export const COMPARE_DEFAULT_OPACITY = 50;

/** Isi body halaman contoh untuk latihan CSS, dipakai preview dan pohon DOM. */
export const CSS_SAMPLE_BODY = `<h1>Judul contoh</h1><p>Ini paragraf contoh untuk melihat hasil CSS kamu.</p><a href="#">Contoh link</a>`;

/** Latihan ini punya tampilan target yang bisa dibandingkan? */
export function hasCompareTarget(
  exerciseLanguage: string,
  example: LessonExample | null | undefined,
): boolean {
  if (exerciseLanguage !== "html" && exerciseLanguage !== "css") {
    return false;
  }
  if (!example) return false;
  return example.language === exerciseLanguage;
}

/**
 * Bangun dokumen tampilan target dari kode contoh. Aturannya sama
 * seperti preview latihan: HTML dibungkus dokumen sederhana (atau
 * dipakai apa adanya kalau sudah dokumen lengkap), CSS diterapkan
 * pada body contoh yang sama dengan preview siswa supaya
 * perbandingannya sepadan.
 */
export function buildTargetSrcDoc(
  code: string,
  language: "html" | "css",
  cssSampleBody: string,
): string {
  if (language === "css") {
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${escapeForStyleTag(code)}</style></head><body>${cssSampleBody}</body></html>`;
  }
  if (/<!doctype|<html/i.test(code)) return code;
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33}</style></head><body>${code}</body></html>`;
}

/** Batasi offset supaya lapisan tidak hilang dari preview. */
export function clampOffset(offset: CompareOffset): CompareOffset {
  const clamp = (v: number) =>
    Math.max(-COMPARE_OFFSET_LIMIT, Math.min(COMPARE_OFFSET_LIMIT, v));
  return { x: clamp(offset.x), y: clamp(offset.y) };
}

/** Geser offset sejauh dx/dy, lalu batasi. */
export function moveOffset(
  offset: CompareOffset,
  dx: number,
  dy: number,
): CompareOffset {
  return clampOffset({ x: offset.x + dx, y: offset.y + dy });
}

/** Gaya posisi untuk lapisan overlay. */
export function offsetToStyle(offset: CompareOffset): { transform: string } {
  return { transform: `translate(${offset.x}px, ${offset.y}px)` };
}
