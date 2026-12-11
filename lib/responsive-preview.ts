/**
 * Pratinjau multi-layar responsif: pilih lebar perangkat untuk preview,
 * lalu preview diperkecil skalanya supaya tetap terlihat utuh di layar HP.
 * Semua fungsi di sini murni supaya gampang diuji dengan node.
 */

export type PreviewSizeId = "phone" | "tablet" | "desktop";

export type PreviewPreset = {
  id: PreviewSizeId;
  label: string;
  /** Lebar perangkat dalam piksel; null berarti lebar penuh. */
  width: number | null;
  /** Teks yang tampil untuk ukuran yang aktif. */
  activeNote: string;
};

export const PREVIEW_PRESETS: PreviewPreset[] = [
  {
    id: "phone",
    label: "HP 360",
    width: 360,
    activeNote: "HP kecil, 360 px",
  },
  {
    id: "tablet",
    label: "Tablet 768",
    width: 768,
    activeNote: "Tablet, 768 px",
  },
  {
    id: "desktop",
    label: "Desktop",
    width: null,
    activeNote: "Desktop, lebar penuh",
  },
];

export function previewPreset(id: PreviewSizeId): PreviewPreset {
  return (
    PREVIEW_PRESETS.find((p) => p.id === id) ?? PREVIEW_PRESETS[2]
  );
}

export function isPreviewSizeId(value: unknown): value is PreviewSizeId {
  return value === "phone" || value === "tablet" || value === "desktop";
}

/**
 * Skala supaya frame selebar deviceWidth muat di dalam wadah selebar
 * containerWidth. Tidak pernah diperbesar (maksimal 1), jadi tampilan
 * tidak jadi buram saat wadah lebih lebar dari perangkat.
 */
export function previewScale(
  containerWidth: number,
  deviceWidth: number | null,
): number {
  if (!deviceWidth || deviceWidth <= 0) return 1;
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) return 1;
  return Math.min(1, containerWidth / deviceWidth);
}

/**
 * Tinggi layout frame sebelum diskalakan. Karena transform scale tidak
 * mengubah ukuran layout, tinggi ini dibagi skala supaya setelah
 * diperkecil frame terlihat setinggi containerHeight.
 */
export function previewFrameHeight(
  containerHeight: number,
  scale: number,
): number {
  if (!Number.isFinite(containerHeight) || containerHeight <= 0) return 0;
  if (!Number.isFinite(scale) || scale <= 0) return containerHeight;
  return containerHeight / scale;
}

/** Kunci localStorage untuk pilihan ukuran preview terakhir. */
export const PREVIEW_SIZE_KEY = "codexa-preview-size-v1";

export function loadPreviewSize(): PreviewSizeId {
  try {
    const raw = window.localStorage.getItem(PREVIEW_SIZE_KEY);
    return isPreviewSizeId(raw) ? raw : "desktop";
  } catch {
    return "desktop";
  }
}

export function savePreviewSize(id: PreviewSizeId): void {
  try {
    window.localStorage.setItem(PREVIEW_SIZE_KEY, id);
  } catch {
    // Penyimpanan tidak tersedia, pilihan sesi ini tetap tampil.
  }
}
