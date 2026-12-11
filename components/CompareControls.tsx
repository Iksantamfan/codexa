"use client";

import type { CompareOffset } from "@/lib/compare-target";
import { COMPARE_OFFSET_STEP } from "@/lib/compare-target";

/**
 * Panel kontrol overlay Bandingkan Target. Dipakai di bawah preview
 * latihan saat overlay aktif: slider transparansi, tombol panah untuk
 * menggeser lapisan target, reset posisi, dan tutup.
 * Semua kontrol min 44px supaya gampang diketuk di HP.
 */

export default function CompareControls({
  opacity,
  offset,
  onOpacityChange,
  onMove,
  onReset,
  onClose,
}: {
  opacity: number;
  offset: CompareOffset;
  onOpacityChange: (value: number) => void;
  onMove: (dx: number, dy: number) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const step = COMPARE_OFFSET_STEP;
  const arrow =
    "flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-lg font-bold text-ink transition-colors hover:border-line-strong active:bg-surface-soft";
  return (
    <div className="mt-2 rounded-card border border-accent/40 bg-accent-soft/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-accent-ink">
          Bandingkan dengan contoh pelajaran
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup perbandingan"
          className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-soft active:bg-accent-soft"
        >
          Tutup
        </button>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        Lapisan di atas preview adalah tampilan contoh dari pelajaran ini.
        Atur transparansi dan geser posisinya untuk melihat selisih posisi,
        jarak, dan ukuran elemen.
      </p>
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          aria-label="Lapisan lebih transparan"
          onClick={() => onOpacityChange(Math.max(0, opacity - 10))}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-lg font-bold text-ink transition-colors hover:border-line-strong active:bg-surface-soft"
        >
          −
        </button>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={opacity}
          aria-label="Atur transparansi lapisan contoh"
          onChange={(e) => onOpacityChange(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 accent-[#0091ff]"
        />
        <button
          type="button"
          aria-label="Lapisan lebih jelas"
          onClick={() => onOpacityChange(Math.min(100, opacity + 10))}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-lg font-bold text-ink transition-colors hover:border-line-strong active:bg-surface-soft"
        >
          +
        </button>
        <span className="w-12 shrink-0 text-center font-mono text-sm text-ink">
          {opacity}%
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted">Geser lapisan</span>
        <span className="inline-grid shrink-0 grid-cols-3 gap-1" role="group" aria-label="Geser lapisan contoh">
          <span />
          <button
            type="button"
            aria-label="Geser lapisan ke atas"
            onClick={() => onMove(0, -step)}
            className={arrow}
          >
            ↑
          </button>
          <span />
          <button
            type="button"
            aria-label="Geser lapisan ke kiri"
            onClick={() => onMove(-step, 0)}
            className={arrow}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Reset posisi lapisan"
            onClick={onReset}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-xs font-semibold text-ink transition-colors hover:border-line-strong active:bg-surface-soft"
          >
            0,0
          </button>
          <button
            type="button"
            aria-label="Geser lapisan ke kanan"
            onClick={() => onMove(step, 0)}
            className={arrow}
          >
            →
          </button>
          <span />
          <button
            type="button"
            aria-label="Geser lapisan ke bawah"
            onClick={() => onMove(0, step)}
            className={arrow}
          >
            ↓
          </button>
          <span />
        </span>
        <span className="font-mono text-xs text-muted">
          {offset.x},{offset.y}
        </span>
      </div>
    </div>
  );
}
