"use client";

import { useEffect, useState } from "react";

/**
 * Pengenalan singkat saat pertama kali masuk, untuk tamu maupun pengguna
 * baru. Muncul sekali saja, ditandai di localStorage saat ditutup.
 */
const SEEN_KEY = "codexa-onboarding-seen-v1";

const STEPS = [
  {
    title: "Pilih jalurmu",
    text: "Mulai dari HTML, lanjut ke CSS dan JavaScript, urut dari yang paling dasar.",
  },
  {
    title: "Kerjakan pelajarannya",
    text: "Baca materi, coba kodenya langsung di editor, lalu jawab kuisnya.",
  },
  {
    title: "Kumpulkan XP",
    text: "Tandai pelajaran selesai untuk dapat XP, jaga streak harianmu, dan naik level.",
  },
];

export default function Onboarding() {
  const [open, setOpen] = useState(false);

  // Cek setelah mount supaya HTML server dan hasil hydrate pertama sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(SEEN_KEY)) setOpen(true);
    } catch {
      // Penyimpanan tidak tersedia, jangan ganggu dengan pengenalan.
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  function close() {
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Abaikan.
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Pengenalan Codexa"
    >
      <div className="w-full max-w-sm rounded-card border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg font-bold text-ink">Mulai belajar ngoding</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Tiga langkah singkat sebelum mulai.
        </p>
        <ol className="mt-4 space-y-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex items-start gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-ink"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">
                  {step.title}
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted">
                  {step.text}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={close}
          className="mt-5 min-h-11 w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Mulai belajar
        </button>
      </div>
    </div>
  );
}
