"use client";

import { useEffect, useRef, useState } from "react";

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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  // Elemen yang sedang fokus sebelum dialog dibuka, supaya fokus bisa
  // dikembalikan ke sana saat dialog ditutup.
  const previouslyFocusedRef = useRef<Element | null>(null);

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

  // Saat dialog terbuka: simpan fokus lama, pindah fokus ke tombol
  // tutup, tangkap Tab di dalam dialog (focus trap) dan Escape untuk
  // menutup. Saat dialog tertutup, kembalikan fokus ke elemen semula.
  useEffect(() => {
    if (!open) return;
    previouslyFocusedRef.current = document.activeElement;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const prev = previouslyFocusedRef.current;
      if (prev instanceof HTMLElement) prev.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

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
      ref={dialogRef}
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
          ref={closeButtonRef}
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
