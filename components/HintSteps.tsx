"use client";

import { useEffect, useState } from "react";

/**
 * Hint bertahap: hint dibuka satu per satu, dari yang paling samar ke
 * yang paling spesifik. Jumlah hint mengikuti data (biasanya 2 untuk
 * latihan pelajaran, 3 untuk tantangan).
 */
export default function HintSteps({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);
  // Kalau soal berganti (hints baru), mulai lagi dari hint pertama.
  const hintsKey = hints.join("\n");
  useEffect(() => {
    setShown(0);
  }, [hintsKey]);
  if (hints.length === 0) return null;
  if (shown === 0) {
    return (
      <button
        type="button"
        onClick={() => setShown(1)}
        className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
      >
        Lihat hint
      </button>
    );
  }
  return (
    <div className="rounded-lg bg-accent-soft px-4 py-3">
      <p className="text-xs font-semibold text-accent-ink">
        Hint {shown} dari {hints.length}
      </p>
      <ol className="mt-2 space-y-2">
        {hints.slice(0, shown).map((hint, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm leading-relaxed text-accent-ink"
          >
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span>{hint}</span>
          </li>
        ))}
      </ol>
      {shown < hints.length ? (
        <button
          type="button"
          onClick={() => setShown((s) => s + 1)}
          className="mt-3 min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Hint berikutnya
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShown(0)}
          className="mt-3 min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-medium text-ink-soft transition-colors hover:bg-surface-soft"
        >
          Sembunyikan hint
        </button>
      )}
    </div>
  );
}
