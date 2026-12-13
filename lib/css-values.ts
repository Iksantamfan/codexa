/**
 * Deteksi nilai CSS di posisi kursor + rentang slider untuk nilainya.
 * Murni, tanpa DOM, bisa diuji dengan node.
 *
 * Didukung:
 * - Angka ukuran (px, rem, em, %, vh, vw, tanpa satuan) pada properti
 *   yang dikenal, misal font-size, width, padding, line-height, opacity.
 * - Warna: hex 3/6 digit, rgb()/rgba(), hsl()/hsla(), dan nama warna
 *   umum. Nilai rgb()/hsl()/nama ditulis balik sebagai hex.
 */

export type CssValueKind = "length" | "color";

export type CssValueToken = {
  from: number;
  to: number;
  property: string;
  kind: CssValueKind;
  raw: string;
  /** Nilai angka, hanya untuk kind length. */
  num?: number;
  /** Satuan, hanya untuk kind length ("" kalau tanpa satuan). */
  unit?: string;
  /** Warna normalisasi #rrggbb, hanya untuk kind color. */
  hex?: string;
};

export type SliderRange = { min: number; max: number; step: number };

export type CssLanguage = "css" | "html" | "javascript";

/** Properti panjang yang didukung slider, dengan rentang per satuan. */
const LENGTH_RANGES: Record<
  string,
  Partial<Record<string, SliderRange>>
> = {
  "font-size": {
    px: { min: 8, max: 72, step: 1 },
    rem: { min: 0.5, max: 4, step: 0.1 },
    em: { min: 0.5, max: 4, step: 0.1 },
    "%": { min: 50, max: 200, step: 1 },
  },
  width: {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 40, step: 0.5 },
    em: { min: 0, max: 40, step: 0.5 },
    vw: { min: 0, max: 100, step: 1 },
  },
  height: {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 40, step: 0.5 },
    em: { min: 0, max: 40, step: 0.5 },
    vh: { min: 0, max: 100, step: 1 },
  },
  "min-width": {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
  },
  "max-width": {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
  },
  "min-height": {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
  },
  "max-height": {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
  },
  padding: {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "padding-top": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "padding-right": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "padding-bottom": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "padding-left": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  margin: {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "margin-top": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "margin-right": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "margin-bottom": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "margin-left": {
    px: { min: 0, max: 128, step: 1 },
    rem: { min: 0, max: 8, step: 0.25 },
    em: { min: 0, max: 8, step: 0.25 },
    "%": { min: 0, max: 50, step: 1 },
  },
  gap: {
    px: { min: 0, max: 64, step: 1 },
    rem: { min: 0, max: 4, step: 0.25 },
    em: { min: 0, max: 4, step: 0.25 },
  },
  "row-gap": {
    px: { min: 0, max: 64, step: 1 },
    rem: { min: 0, max: 4, step: 0.25 },
    em: { min: 0, max: 4, step: 0.25 },
  },
  "column-gap": {
    px: { min: 0, max: 64, step: 1 },
    rem: { min: 0, max: 4, step: 0.25 },
    em: { min: 0, max: 4, step: 0.25 },
  },
  "border-radius": {
    px: { min: 0, max: 100, step: 1 },
    "%": { min: 0, max: 50, step: 1 },
    rem: { min: 0, max: 6, step: 0.25 },
    em: { min: 0, max: 6, step: 0.25 },
  },
  "border-top-left-radius": {
    px: { min: 0, max: 100, step: 1 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "border-top-right-radius": {
    px: { min: 0, max: 100, step: 1 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "border-bottom-left-radius": {
    px: { min: 0, max: 100, step: 1 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "border-bottom-right-radius": {
    px: { min: 0, max: 100, step: 1 },
    "%": { min: 0, max: 50, step: 1 },
  },
  "border-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "border-top-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "border-right-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "border-bottom-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "border-left-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "outline-width": {
    px: { min: 0, max: 24, step: 1 },
    rem: { min: 0, max: 2, step: 0.1 },
    em: { min: 0, max: 2, step: 0.1 },
  },
  "line-height": {
    px: { min: 8, max: 72, step: 1 },
    "%": { min: 50, max: 200, step: 1 },
    "": { min: 1, max: 3, step: 0.1 },
  },
  "letter-spacing": {
    px: { min: 0, max: 20, step: 0.5 },
    em: { min: 0, max: 2, step: 0.05 },
    rem: { min: 0, max: 2, step: 0.05 },
  },
  top: {
    px: { min: 0, max: 500, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 20, step: 0.5 },
    em: { min: 0, max: 20, step: 0.5 },
  },
  right: {
    px: { min: 0, max: 500, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 20, step: 0.5 },
    em: { min: 0, max: 20, step: 0.5 },
  },
  bottom: {
    px: { min: 0, max: 500, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 20, step: 0.5 },
    em: { min: 0, max: 20, step: 0.5 },
  },
  left: {
    px: { min: 0, max: 500, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
    rem: { min: 0, max: 20, step: 0.5 },
    em: { min: 0, max: 20, step: 0.5 },
  },
  "flex-basis": {
    px: { min: 0, max: 1000, step: 1 },
    "%": { min: 0, max: 100, step: 1 },
  },
  opacity: { "": { min: 0, max: 1, step: 0.05 } },
  "font-weight": { "": { min: 100, max: 900, step: 100 } },
  "flex-grow": { "": { min: 0, max: 5, step: 1 } },
  "flex-shrink": { "": { min: 0, max: 5, step: 1 } },
  "z-index": { "": { min: 0, max: 100, step: 1 } },
};

/** Properti warna yang didukung pemilih warna. */
const COLOR_PROPERTIES = new Set([
  "color",
  "background-color",
  "border-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline-color",
  "text-decoration-color",
]);

/**
 * Shorthand yang nilainya boleh berisi warna atau panjang.
 * border: panjangnya diperlakukan sebagai border-width.
 */
const SHORTHAND_PROPERTIES = new Set([
  "background",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "outline",
]);

/** Nama warna umum yang dikenali, dipetakan ke hex. */
export const NAMED_COLORS: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  orange: "#ffa500",
  purple: "#800080",
  pink: "#ffc0cb",
  brown: "#a52a2a",
  gray: "#808080",
  grey: "#808080",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  lime: "#00ff00",
  navy: "#000080",
  teal: "#008080",
  maroon: "#800000",
  olive: "#808000",
  silver: "#c0c0c0",
  gold: "#ffd700",
  coral: "#ff7f50",
  salmon: "#fa8072",
  khaki: "#f0e68c",
  indigo: "#4b0082",
  violet: "#ee82ee",
  skyblue: "#87ceeb",
  transparent: "#000000",
};

/** Warna cepat yang ditawarkan di pemilih warna. */
export const QUICK_COLORS: string[] = [
  "#6d28d9",
  "#221d33",
  "#ffffff",
  "#000000",
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#3b82f6",
  "#ec4899",
];

/**
 * Rentang slider untuk properti dan satuan tertentu.
 * null kalau properti atau satuan itu tidak didukung slider.
 */
export function sliderRangeFor(
  property: string,
  unit: string,
): SliderRange | null {
  const byUnit = LENGTH_RANGES[property];
  if (!byUnit) return null;
  return byUnit[unit] ?? null;
}

/** Rentang slider untuk sebuah token, termasuk shorthand border. */
export function rangeForToken(token: CssValueToken): SliderRange | null {
  const property = SHORTHAND_PROPERTIES.has(token.property)
    ? "border-width"
    : token.property;
  return sliderRangeFor(property, token.unit ?? "");
}

/** Bulatkan angka supaya tidak muncul sisa koma desimal. */
export function formatNumber(num: number): string {
  const rounded = Math.round(num * 100) / 100;
  return String(rounded);
}

/** Format nilai panjang baru dari angka dan satuan token. */
export function formatLengthValue(num: number, unit: string): string {
  return `${formatNumber(num)}${unit}`;
}

function expandHex(raw: string): string {
  const hex = raw.slice(1).toLowerCase();
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  return `#${hex}`;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const light = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/**
 * Ubah teks warna apa pun yang didukung menjadi hex #rrggbb.
 * null kalau teks bukan warna yang dikenali. Alpha pada rgba()/hsla()
 * diabaikan, hasilnya warna tanpa transparansi.
 */
export function colorToHex(raw: string): string | null {
  const text = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(text) || /^#[0-9a-f]{6}$/.test(text)) {
    return expandHex(text);
  }
  const rgbMatch =
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*[\d.]+\s*)?\)$/.exec(
      text,
    );
  if (rgbMatch) {
    return rgbToHex(
      Number(rgbMatch[1]),
      Number(rgbMatch[2]),
      Number(rgbMatch[3]),
    );
  }
  const hslMatch =
    /^hsla?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*(?:,\s*[\d.]+\s*)?\)$/.exec(
      text,
    );
  if (hslMatch) {
    return hslToHex(
      Number(hslMatch[1]),
      Number(hslMatch[2]) / 100,
      Number(hslMatch[3]) / 100,
    );
  }
  const named = NAMED_COLORS[text];
  return named ?? null;
}

type Region = { from: number; to: number };

/** Cari wilayah CSS yang memuat posisi: file CSS utuh, blok <style>, atau atribut style. */
function cssRegionFor(
  code: string,
  pos: number,
  language: CssLanguage,
): Region | null {
  if (language === "css") return { from: 0, to: code.length };
  if (language !== "html") return null;
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let m: RegExpExecArray | null;
  while ((m = styleRe.exec(code)) !== null) {
    const contentStart = m.index + m[0].indexOf(m[1]);
    const contentEnd = contentStart + m[1].length;
    if (pos >= contentStart && pos <= contentEnd) {
      return { from: contentStart, to: contentEnd };
    }
  }
  const attrRe = /style\s*=\s*(["'])([\s\S]*?)\1/gi;
  while ((m = attrRe.exec(code)) !== null) {
    const contentStart = m.index + m[0].indexOf(m[2]);
    const contentEnd = contentStart + m[2].length;
    if (pos >= contentStart && pos <= contentEnd) {
      return { from: contentStart, to: contentEnd };
    }
  }
  return null;
}

/** true kalau posisi berada di dalam komentar CSS dalam wilayah. */
function insideComment(regionText: string, offset: number): boolean {
  const before = regionText.slice(0, offset);
  const open = before.lastIndexOf("/*");
  if (open === -1) return false;
  const close = before.indexOf("*/", open);
  return close === -1;
}

type Candidate = {
  from: number;
  to: number;
  text: string;
  kind: "length" | "color";
};

/** Cari semua kandidat token nilai di dalam teks nilai deklarasi. */
function findCandidates(valueText: string): Candidate[] {
  const out: Candidate[] = [];
  // Rentang yang sudah diklaim warna/fungsi: angka di dalamnya
  // (misal 255 di rgba(255, 0, 0) atau 10 di url(a10.png)) bukan
  // token panjang yang bisa digeser slider.
  const claimed: { from: number; to: number }[] = [];
  const hexRe = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
  let m: RegExpExecArray | null;
  while ((m = hexRe.exec(valueText)) !== null) {
    out.push({ from: m.index, to: m.index + m[0].length, text: m[0], kind: "color" });
    claimed.push({ from: m.index, to: m.index + m[0].length });
  }
  const funcRe = /(?:rgba?|hsla?)\([^)]*\)/gi;
  while ((m = funcRe.exec(valueText)) !== null) {
    out.push({ from: m.index, to: m.index + m[0].length, text: m[0], kind: "color" });
    claimed.push({ from: m.index, to: m.index + m[0].length });
  }
  const urlRe = /url\([^)]*\)/gi;
  while ((m = urlRe.exec(valueText)) !== null) {
    claimed.push({ from: m.index, to: m.index + m[0].length });
  }
  const wordRe = /\b[a-zA-Z]+\b/g;
  while ((m = wordRe.exec(valueText)) !== null) {
    const lower = m[0].toLowerCase();
    if (NAMED_COLORS[lower] !== undefined) {
      out.push({ from: m.index, to: m.index + m[0].length, text: m[0], kind: "color" });
    }
  }
  const numRe = /-?\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex)?/gi;
  while ((m = numRe.exec(valueText)) !== null) {
    // Angka yang menempel di kata lain (misal di url) bukan nilai.
    const before = valueText[m.index - 1];
    if (before !== undefined && /[a-zA-Z0-9._-]/.test(before)) continue;
    // Angka di dalam rentang yang sudah diklaim (rgba, url, hex).
    const start = m.index;
    if (claimed.some((r) => start >= r.from && start < r.to)) continue;
    out.push({ from: m.index, to: m.index + m[0].length, text: m[0], kind: "length" });
  }
  return out;
}

/**
 * Deteksi nilai CSS di posisi kursor.
 * Mengembalikan token dengan rentang absolut di dokumen, atau null
 * kalau kursor tidak berada di nilai CSS yang didukung. Kursor di ujung
 * akhir token masih dihitung di dalam token.
 */
export function detectCssValueAt(
  code: string,
  pos: number,
  language: CssLanguage,
): CssValueToken | null {
  const region = cssRegionFor(code, pos, language);
  if (!region) return null;
  const regionText = code.slice(region.from, region.to);
  const offset = pos - region.from;
  if (insideComment(regionText, offset)) return null;

  // Batas deklarasi: mundur ke { ; } terdekat, maju ke ; } terdekat.
  let declStart = 0;
  for (let i = offset - 1; i >= 0; i--) {
    const ch = regionText[i];
    if (ch === "{" || ch === ";" || ch === "}") {
      declStart = i + 1;
      break;
    }
    if (i === 0) declStart = 0;
  }
  let declEnd = regionText.length;
  for (let i = offset; i < regionText.length; i++) {
    const ch = regionText[i];
    if (ch === ";" || ch === "}") {
      declEnd = i;
      break;
    }
  }
  const declText = regionText.slice(declStart, declEnd);
  const colonIdx = declText.indexOf(":");
  if (colonIdx === -1) return null;
  const property = declText.slice(0, colonIdx).trim().toLowerCase();
  if (!/^[a-z-]+$/.test(property)) return null;
  // Kursor harus berada di sisi nilai, bukan di nama properti.
  if (offset - declStart <= colonIdx) return null;

  const valueText = declText.slice(colonIdx + 1);
  const valueStart = declStart + colonIdx + 1;
  const candidates = findCandidates(valueText);
  const localPos = offset - valueStart;
  const hit = candidates.find((c) => localPos >= c.from && localPos <= c.to);
  if (!hit) return null;

  const from = region.from + valueStart + hit.from;
  const to = region.from + valueStart + hit.to;

  if (hit.kind === "color") {
    const hex = colorToHex(hit.text);
    if (!hex) return null;
    if (!COLOR_PROPERTIES.has(property) && !SHORTHAND_PROPERTIES.has(property)) {
      return null;
    }
    return { from, to, property, kind: "color", raw: hit.text, hex };
  }

  // length
  const numMatch = /^(-?\d+(?:\.\d+)?)(px|rem|em|%|vh|vw|vmin|vmax|ch|ex)?$/i.exec(
    hit.text,
  );
  if (!numMatch) return null;
  const num = Number(numMatch[1]);
  const unit = (numMatch[2] ?? "").toLowerCase();
  const rangeProperty = SHORTHAND_PROPERTIES.has(property)
    ? "border-width"
    : property;
  if (!sliderRangeFor(rangeProperty, unit)) return null;
  return {
    from,
    to,
    property,
    kind: "length",
    raw: hit.text,
    num,
    unit,
  };
}
