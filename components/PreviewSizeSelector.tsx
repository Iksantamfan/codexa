"use client";

import { useEffect, useState } from "react";
import { PREVIEW_PRESETS, previewPreset } from "@/lib/responsive-preview";
import type { PreviewSizeId } from "@/lib/responsive-preview";

/**
 * Pilihan ukuran perangkat untuk preview: HP kecil (360 px), tablet
 * (768 px), atau desktop (lebar penuh). Tampilan segmented control
 * seperti filter kategori di kamus, tombol min 44px supaya gampang
 * diketuk di HP.
 */
export default function PreviewSizeSelector({
  value,
  onChange,
}: {
  value: PreviewSizeId;
  onChange: (id: PreviewSizeId) => void;
}) {
  const active = previewPreset(value);
  // aria-live baru diumumkan setelah mount: tanpa ini, screen reader
  // membacakan teks awal saat halaman pertama dimuat.
  const [liveReady, setLiveReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLiveReady(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="flex gap-1 rounded-xl border border-line bg-surface p-1"
        role="group"
        aria-label="Ukuran preview"
      >
        {PREVIEW_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange(preset.id)}
            aria-pressed={value === preset.id}
            className={`min-h-11 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              value === preset.id
                ? "bg-accent text-white"
                : "text-ink-soft hover:bg-surface-soft"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <span
        className="text-xs text-muted"
        {...(liveReady ? { "aria-live": "polite" as const } : {})}
      >
        {active.activeNote}
      </span>
    </div>
  );
}
