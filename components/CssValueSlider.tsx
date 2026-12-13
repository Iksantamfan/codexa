"use client";

import type { CssValueToken } from "@/lib/css-values";
import {
  QUICK_COLORS,
  formatLengthValue,
  rangeForToken,
} from "@/lib/css-values";

/**
 * Panel slider nilai CSS: muncul saat kursor berada di nilai CSS
 * yang dikenali di editor. Dipakai di editor workspace (CodeMirror)
 * dan editor latihan (textarea). Area editor di keduanya gelap,
 * jadi panel memakai gaya gelap yang sama.
 *
 * Slider: nilai dikontrol dari token (sumber kebenaran di parent),
 * setiap geseran memanggil onApply dengan teks pengganti. Riwayat
 * undo dijaga parent lewat dispatch CodeMirror atau execCommand.
 */

export default function CssValueSlider({
  token,
  onApply,
  onClose,
}: {
  token: CssValueToken;
  onApply: (text: string) => void;
  onClose: () => void;
}) {
  const closeBtn =
    "min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 active:bg-white/15";
  const stepBtn =
    "flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-lg font-bold text-white/85 transition-colors hover:bg-white/10 active:bg-white/15";
  if (token.kind === "color") {
    const hex = token.hex ?? "#000000";
    return (
      <div className="border-b border-white/10 bg-[#211d33] px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 text-xs font-semibold text-white/85">
            {token.property}{" "}
            <span className="font-mono font-normal text-white/60">
              {token.raw}
            </span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengatur nilai"
            className={closeBtn}
          >
            Tutup
          </button>
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <label className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/5 px-1">
            <span className="sr-only">Pilih warna</span>
            <input
              type="color"
              value={hex}
              aria-label="Pilih warna"
              onChange={(e) => onApply(e.target.value.toLowerCase())}
              className="h-9 w-12 cursor-pointer bg-transparent"
            />
          </label>
          <span className="font-mono text-sm text-white/85">{hex}</span>
        </div>
        <p className="mt-2.5 text-xs font-semibold text-white/60">
          Warna cepat
        </p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {QUICK_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Pakai warna ${c}`}
              onClick={() => onApply(c)}
              className={`h-11 w-11 shrink-0 rounded-full border-2 transition-transform active:scale-95 ${
                c.toLowerCase() === hex
                  ? "border-white"
                  : "border-white/25"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-white/50">
          Pilih warna untuk mengubah kode, preview ikut berubah.
        </p>
      </div>
    );
  }

  const range = rangeForToken(token);
  const num = token.num ?? 0;
  const unit = token.unit ?? "";
  if (!range) {
    return (
      <div className="border-b border-white/10 bg-[#211d33] px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 text-xs text-white/75">
            Nilai {token.property} {token.raw} tidak bisa diatur dengan
            slider.
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengatur nilai"
            className={closeBtn}
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }
  const step = range.step;
  const shown = Math.max(range.min, Math.min(range.max, num));
  const applyNum = (next: number) => {
    const clamped = Math.max(range.min, Math.min(range.max, next));
    onApply(formatLengthValue(clamped, unit));
  };

  return (
    <div className="border-b border-white/10 bg-[#211d33] px-3 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-xs font-semibold text-white/85">
          {token.property}{" "}
          <span className="font-mono font-normal text-white/60">
            {token.raw}
          </span>
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengatur nilai"
          className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 active:bg-white/15"
        >
          Tutup
        </button>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          aria-label="Kurangi nilai"
          onClick={() => applyNum(num - step)}
          className={stepBtn}
        >
          −
        </button>
        <input
          type="range"
          min={range.min}
          max={range.max}
          step={step}
          value={shown}
          aria-label={`Atur ${token.property}`}
          onChange={(e) => applyNum(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 accent-[#0091ff]"
        />
        <button
          type="button"
          aria-label="Tambah nilai"
          onClick={() => applyNum(num + step)}
          className={stepBtn}
        >
          +
        </button>
      </div>
      <p className="mt-1 text-center font-mono text-sm text-white/85">
        {formatLengthValue(num, unit)}
        <span className="ml-2 font-sans text-[11px] text-white/50">
          {range.min}
          {unit} sampai {range.max}
          {unit}
        </span>
      </p>
      <p className="mt-1.5 text-[11px] leading-relaxed text-white/50">
        Geser untuk mengubah nilai, preview ikut berubah.
      </p>
    </div>
  );
}
