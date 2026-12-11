"use client";

import { explainValueKind, shortPreview } from "@/lib/dom-visualizer";
import type { InspectorValue } from "@/lib/dom-visualizer";
import type { SlowStep, SlowVarValue } from "@/lib/slow-motion";

/**
 * Mode Jalan Lambat JS: jalankan kode latihan baris demi baris.
 * Panel menampilkan baris aktif, nilai variabel setelah langkah itu,
 * dan keluaran console.log yang baru muncul di langkah itu.
 */

function VarRow({ value }: { value: SlowVarValue }) {
  const info = explainValueKind(value.kind);
  return (
    <li className="rounded-lg border border-line bg-surface px-3 py-2.5">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="break-words font-mono text-[13px] font-semibold text-ink">
          {value.name}
        </span>
        <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
          {info.label}
        </span>
        <span className="min-w-0 flex-1 break-words font-mono text-[13px] text-ink">
          {shortPreview(value.text)}
        </span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        {info.explanation}
      </p>
    </li>
  );
}

function ValueRow({ value }: { value: InspectorValue }) {
  const info = explainValueKind(value.kind);
  return (
    <li className="rounded-lg border border-line bg-surface px-3 py-2.5">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent-ink">
          {info.label}
        </span>
        <span className="min-w-0 flex-1 break-words font-mono text-[13px] text-ink">
          {shortPreview(value.text)}
        </span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        {info.explanation}
      </p>
    </li>
  );
}

export default function SlowMotionPanel({
  stepIndex,
  totalSteps,
  capped,
  currentStep,
  finished,
  vars,
  newValues,
  hasSteps,
  onStep,
  onRunAll,
  onRestart,
  onClose,
}: {
  /** Langkah aktif, -1 kalau belum mulai. */
  stepIndex: number;
  totalSteps: number;
  capped: boolean;
  currentStep: SlowStep | null;
  finished: boolean;
  vars: SlowVarValue[];
  newValues: InspectorValue[];
  hasSteps: boolean;
  onStep: () => void;
  onRunAll: () => void;
  onRestart: () => void;
  onClose: () => void;
}) {
  const started = stepIndex >= 0;
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface-soft">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2.5">
        <p className="text-sm font-semibold text-ink">Jalan Lambat</p>
        {hasSteps ? (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-ink">
            {finished
              ? `Selesai, ${totalSteps} langkah`
              : started
                ? `Langkah ${stepIndex + 1} dari ${totalSteps}`
                : `${totalSteps} langkah`}
          </span>
        ) : null}
        <span className="flex-1" />
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-lg px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-soft hover:text-ink"
        >
          Tutup
        </button>
      </div>

      <div className="p-3">
        {!hasSteps ? (
          <p className="text-sm leading-relaxed text-muted">
            Tidak ada baris yang bisa dijalankan selangkah demi selangkah.
            Tulis dulu kodemu di editor.
          </p>
        ) : finished ? (
          <p className="text-sm leading-relaxed text-ink">
            Selesai. Semua baris sudah dijalankan. Tekan Jalankan Semua
            untuk menjalankan kode utuh, atau Mulai Ulang untuk mengulang
            dari awal.
          </p>
        ) : !started ? (
          <p className="text-sm leading-relaxed text-muted">
            Jalankan kodemu baris demi baris. Tekan Langkah untuk
            menjalankan baris pertama, dan lihat nilai variabelnya berubah.
          </p>
        ) : (
          <div>
            {currentStep ? (
              <div>
                <p className="text-xs font-semibold text-muted">
                  Baris {currentStep.lineNo}
                </p>
                <p className="mt-1.5 overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13px] text-ink">
                  {currentStep.text}
                </p>
              </div>
            ) : null}

            <p className="mt-3 text-xs font-semibold text-muted">
              Nilai variabel
            </p>
            {vars.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted">
                Belum ada variabel yang terlacak di langkah ini.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-2">
                {vars.map((v) => (
                  <VarRow key={v.name} value={v} />
                ))}
              </ul>
            )}

            <p className="mt-3 text-xs font-semibold text-muted">
              Keluaran baru di langkah ini
            </p>
            {newValues.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted">
                Tidak ada keluaran baru di langkah ini.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-2">
                {newValues.map((v, idx) => (
                  <ValueRow key={`${idx}-${v.kind}-${v.text.slice(0, 24)}`} value={v} />
                ))}
              </ul>
            )}
          </div>
        )}

        {capped ? (
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Dibatasi 100 langkah. Sisa kode jalan sekaligus di langkah
            terakhir.
          </p>
        ) : null}
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Perulangan dan fungsi jalan utuh dalam satu langkah. Hanya
          variabel tingkat atas yang dilacak.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onStep}
            disabled={!hasSteps || finished}
            className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
          >
            Langkah
          </button>
          <button
            type="button"
            onClick={onRunAll}
            className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
          >
            Jalankan Semua
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
          >
            Mulai Ulang
          </button>
        </div>
      </div>
    </div>
  );
}
