/**
 * Logika murni latihan tap: acak deterministik (seed dari lessonKey)
 * supaya render server dan hydrate pertama sama, plus pemeriksa jawaban.
 * Tanpa dependensi React, supaya bisa diuji langsung dengan node.
 */

export type ShuffledBlock = { text: string; origIndex: number };

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Acak urutan blok secara deterministik dari seed (misal lessonKey). */
export function shuffleBlocks(blocks: string[], seed: string): ShuffledBlock[] {
  const rand = mulberry32(hashString(seed));
  const arr = blocks.map((text, origIndex) => ({ text, origIndex }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Benar hanya kalau semua blok terpilih dan urutannya sama dengan data. */
export function isOrderCorrect(picked: ShuffledBlock[], total: number): boolean {
  return (
    picked.length === total &&
    picked.every((block, i) => block.origIndex === i)
  );
}

/**
 * Bagi kode isi-rumpang di semua penanda ____ menjadi segmen-segmen.
 * Satu soal boleh punya dua penanda (misal tag buka dan tag tutup),
 * keduanya diisi jawaban yang sama.
 */
export function splitBlankParts(code: string): string[] {
  return code.split("____");
}
