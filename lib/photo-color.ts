/**
 * Pengambil Palet Warna dari Foto (round-4 no 6).
 * Konversi warna dan palet pendamping dari satu warna yang dipilih
 * dari foto. Logika murni, bisa diuji Node. Foto sendiri tidak pernah
 * keluar dari perangkat pengguna: dibaca lewat FileReader dan canvas
 * di browser, tidak diunggah ke server mana pun.
 */

export type Rgb = { r: number; g: number; b: number };

export type Hsl = { h: number; s: number; l: number };

export type CompanionColor = {
  id: string;
  name: string;
  hex: string;
  description: string;
};

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/** Ubah nilai RGB (0-255) menjadi kode hex #rrggbb. Nilai dijepit. */
export function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

/** Ubah kode hex #rgb atau #rrggbb menjadi RGB. null kalau tidak valid. */
export function hexToRgb(raw: string): Rgb | null {
  const text = raw.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(text);
  if (short) {
    return {
      r: parseInt(short[1] + short[1], 16),
      g: parseInt(short[2] + short[2], 16),
      b: parseInt(short[3] + short[3], 16),
    };
  }
  const full = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(text);
  if (!full) return null;
  return {
    r: parseInt(full[1], 16),
    g: parseInt(full[2], 16),
    b: parseInt(full[3], 16),
  };
}

/** Ubah kode hex menjadi HSL (h 0-360, s dan l 0-1). null kalau tidak valid. */
export function hexToHsl(raw: string): Hsl | null {
  const rgb = hexToRgb(raw);
  if (!rgb) return null;
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s, l };
}

/** Ubah HSL (h 0-360, s dan l 0-1) menjadi kode hex #rrggbb. */
export function hslToHex(h: number, s: number, l: number): string {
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
 * Palet pendamping dari satu warna dasar, 5 warna dengan aturan roda
 * warna sederhana: lebih terang, lebih gelap, komplementer (lawan
 * arah, hue +180), dan dua warna serasi (hue -30 dan +30).
 * [] kalau kode hex tidak valid. Warna abu-abu (saturasi 0) tetap
 * dapat terang/gelap, tapi komplementer dan serasi sama dengan warna
 * dasar karena tidak punya hue.
 */
export function companionPalette(baseHex: string): CompanionColor[] {
  const hsl = hexToHsl(baseHex);
  if (!hsl) return [];
  const { h, s, l } = hsl;
  // Warna abu-abu (saturasi 0) tidak punya hue: komplementer dan
  // serasi hasilnya sama persis dengan warna dasar. Jelaskan di
  // deskripsi supaya pengguna tidak mengira paletnya rusak.
  const greyNote =
    s === 0
      ? " Warna abu-abu tidak punya hue, jadi warnanya sama dengan warna dasar."
      : "";
  return [
    {
      id: "terang",
      name: "Lebih terang",
      hex: hslToHex(h, s, Math.min(0.92, l + 0.18)),
      description: "Warna yang sama tapi lebih terang, cocok untuk latar.",
    },
    {
      id: "gelap",
      name: "Lebih gelap",
      hex: hslToHex(h, s, Math.max(0.08, l - 0.18)),
      description: "Warna yang sama tapi lebih gelap, cocok untuk teks.",
    },
    {
      id: "komplementer",
      name: "Komplementer",
      hex: hslToHex(h + 180, s, l),
      description: `Warna berlawanan di roda warna, cocok untuk aksen.${greyNote}`,
    },
    {
      id: "serasi-kiri",
      name: "Serasi kiri",
      hex: hslToHex(h - 30, s, l),
      description: `Warna tetangga di roda warna, enak dipandang berdampingan.${greyNote}`,
    },
    {
      id: "serasi-kanan",
      name: "Serasi kanan",
      hex: hslToHex(h + 30, s, l),
      description: `Warna tetangga di roda warna, enak dipandang berdampingan.${greyNote}`,
    },
  ];
}

/** Teks yang disisipkan ke editor saat warna diketuk: kode hex-nya. */
export function insertTextForColor(hex: string): string {
  return hex;
}

/** Ukuran canvas setelah foto diperkecil, sisi terpanjang dibatasi. */
export function pickScale(
  naturalWidth: number,
  naturalHeight: number,
  maxDimension = 1000,
): { width: number; height: number } {
  if (naturalWidth <= 0 || naturalHeight <= 0) return { width: 0, height: 0 };
  const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale)),
  };
}

/**
 * Petakan titik ketuk di layar ke piksel canvas.
 * rect adalah posisi canvas di layar, canvasWidth/Height ukuran
 * piksel canvas. Hasil dijepit di dalam canvas.
 */
export function tapToPixel(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  canvasWidth: number,
  canvasHeight: number,
): { x: number; y: number } {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  const fx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const fy = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  return {
    x: Math.min(canvasWidth - 1, Math.floor(fx * canvasWidth)),
    y: Math.min(canvasHeight - 1, Math.floor(fy * canvasHeight)),
  };
}
