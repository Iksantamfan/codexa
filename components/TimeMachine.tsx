"use client";

import { useState } from "react";
import { snapshotLabel, summarizeDiff } from "@/lib/time-machine";
import type { CodeSnapshot } from "@/lib/time-machine";

/**
 * Mesin Waktu Kode: daftar titik simpan kode (terbaru dulu), tombol
 * kembali ke versi lama, dan tombol simpan manual. Versi yang sedang
 * diedit ikut disimpan dulu sebelum kembali, jadi tidak hilang.
 */
export default function TimeMachine({
  snapshots,
  onRestore,
  onSaveCurrent,
  scopeLabel,
}: {
  snapshots: CodeSnapshot[];
  onRestore: (id: string) => void;
  onSaveCurrent: () => void;
  scopeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const ordered = [...snapshots].reverse();

  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-semibold text-ink"
      >
        <span>
          Mesin Waktu
          {snapshots.length > 0 ? (
            <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-ink">
              {snapshots.length} versi
            </span>
          ) : null}
        </span>
        <span className="text-xs font-medium text-muted" aria-hidden="true">
          {open ? "Tutup" : "Riwayat kode"}
        </span>
      </button>
      {open ? (
        <div className="border-t border-line px-4 py-3">
          <p className="text-xs leading-relaxed text-muted">
            Titik simpan dibuat otomatis setiap {scopeLabel} berhasil
            dijalankan. Versi yang sedang kamu edit ikut disimpan dulu
            sebelum kembali, jadi tidak hilang.
          </p>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="mt-3 min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Simpan versi sekarang
          </button>
          {ordered.length === 0 ? (
            <p className="mt-3 rounded-lg bg-surface-soft px-3 py-2.5 text-sm text-muted">
              Belum ada titik simpan. Jalankan kode sampai berhasil, atau
              simpan versi sekarang.
            </p>
          ) : (
            <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto">
              {ordered.map((snap, i) => {
                const older = ordered[i + 1];
                return (
                  <li
                    key={snap.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-soft px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">
                        {snapshotLabel(snap)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {older
                          ? summarizeDiff(older.code, snap.code)
                          : "Versi pertama"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRestore(snap.id)}
                      className="min-h-11 shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
                    >
                      Kembali ke versi ini
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
