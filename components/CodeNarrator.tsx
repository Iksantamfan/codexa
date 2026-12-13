"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LessonExample } from "@/lib/curriculum";
import { buildNarration } from "@/lib/narrator";

/**
 * Narator Baris Kode (Mode Dengar, fitur round-4 no 3).
 * Membacakan contoh pelajaran baris per baris memakai Web Speech API
 * bawaan browser, tanpa layanan luar dan tanpa kunci API. Baris yang
 * sedang dibahas disorot di CodeBlock lewat onActiveLineChange.
 *
 * Jeda diterapkan sebagai batalkan-dan-tahan-posisi (bukan
 * speechSynthesis.pause) supaya tetap jalan di Safari iPhone, yang
 * terkenal tidak bisa melanjutkan jeda dengan benar.
 */

type Status = "idle" | "playing" | "paused";

export default function CodeNarrator({
  example,
  intro,
  onActiveLineChange,
}: {
  example: LessonExample;
  /** Dibacakan dulu sebelum baris kode, dari catatan contoh atau deskripsi pelajaran. */
  intro: string;
  onActiveLineChange: (lineNo: number | null) => void;
}) {
  const narration = useMemo(
    () => buildNarration(example, intro),
    [example, intro],
  );
  const narrationRef = useRef(narration);
  useEffect(() => {
    narrationRef.current = narration;
  }, [narration]);

  const [status, setStatus] = useState<Status>("idle");
  /** Langkah aktif: -1 pendahuluan, 0..steps.length-1 baris kode. */
  const [stepIndex, setStepIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  /** Kalau tidak ada suara Indonesia, pakai suara lain dan kabari. */
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const stepRef = useRef(-1);
  const sessionRef = useRef(0);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const onActiveLineChangeRef = useRef(onActiveLineChange);
  useEffect(() => {
    onActiveLineChangeRef.current = onActiveLineChange;
  }, [onActiveLineChange]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) =>
        v.lang?.toLowerCase().startsWith("id"),
      );
      voiceRef.current = idVoice ?? voices[0] ?? null;
      setVoiceNote(
        !idVoice && voiceRef.current
          ? `Suara bahasa Indonesia tidak ditemukan di perangkat ini, memakai suara ${voiceRef.current.lang ?? "lain"} jadi pelafalan bisa terdengar Inggris.`
          : null,
      );
    };
    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", pickVoice);
  }, []);

  // Berhenti bicara saat contoh berganti (pindah pelajaran) dan saat
  // komponen dilepas. Status dan langkah ikut di-reset, supaya
  // stepIndex lama tidak menunjuk steps baru yang panjangnya beda.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    stepRef.current = -1;
    setStepIndex(-1);
    setStatus("idle");
    setError(null);
    onActiveLineChangeRef.current(null);
    return () => {
      sessionRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [example.code]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const finish = useCallback(() => {
    stepRef.current = -1;
    setStepIndex(-1);
    setStatus("idle");
    onActiveLineChangeRef.current(null);
  }, []);

  const speakAtRef = useRef<(index: number) => void>(() => {});
  const speakAt = useCallback(
    (index: number) => {
      const current = narrationRef.current;
      if (index >= current.steps.length) {
        finish();
        return;
      }
      const text = index === -1 ? current.intro : current.steps[index].speech;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = 0.95;
      if (voiceRef.current) utterance.voice = voiceRef.current;
      const token = sessionRef.current;
      utterance.onend = () => {
        if (token !== sessionRef.current) return;
        speakAtRef.current(index + 1);
      };
      utterance.onerror = (event) => {
        if (token !== sessionRef.current) return;
        if (event.error === "canceled" || event.error === "interrupted")
          return;
        setError("Suara berhenti mendadak. Coba tekan Dengarkan lagi.");
        finish();
      };
      stepRef.current = index;
      setStepIndex(index);
      onActiveLineChangeRef.current(
        index === -1 ? null : current.steps[index].lineNo,
      );
      window.speechSynthesis.speak(utterance);
    },
    [finish],
  );
  useEffect(() => {
    speakAtRef.current = speakAt;
  }, [speakAt]);

  const start = () => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      setError(
        "Browser ini belum mendukung suara. Coba buka Codexa di Chrome atau Safari terbaru untuk memakai mode dengar.",
      );
      return;
    }
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setError(null);
    setStatus("playing");
    speakAt(-1);
  };

  const pause = () => {
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setStatus("paused");
  };

  const resume = () => {
    // Naikkan sesi dan batalkan dulu: tanpa ini, utterance lama yang
    // masih antre bisa lolos cek token dan speakAt jalan ganda.
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    setError(null);
    setStatus("playing");
    speakAt(stepRef.current);
  };

  const stop = () => {
    sessionRef.current += 1;
    window.speechSynthesis.cancel();
    finish();
  };

  const totalSteps = narration.steps.length;
  const currentStep = stepIndex >= 0 ? narration.steps[stepIndex] : null;

  return (
    <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface-soft">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <p className="text-sm font-semibold text-ink">Dengarkan contoh</p>
        {status !== "idle" ? (
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-ink">
            {stepIndex === -1
              ? "Pendahuluan"
              : `Baris ${stepIndex + 1} dari ${totalSteps}`}
          </span>
        ) : (
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
            {totalSteps} baris
          </span>
        )}
        <span className="flex-1" />
        {status === "idle" ? (
          <button
            type="button"
            onClick={start}
            className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Dengarkan
          </button>
        ) : status === "playing" ? (
          <>
            <button
              type="button"
              onClick={pause}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Jeda
            </button>
            <button
              type="button"
              onClick={stop}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Berhenti
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={resume}
              className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Lanjutkan
            </button>
            <button
              type="button"
              onClick={stop}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Berhenti
            </button>
          </>
        )}
      </div>

      <div className="border-t border-line px-4 py-3">
        {voiceNote ? (
          <p className="mb-2 text-xs leading-relaxed text-muted">
            {voiceNote}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm leading-relaxed text-ink">{error}</p>
        ) : status === "idle" ? (
          <p className="text-sm leading-relaxed text-muted">
            Suara akan membacakan contoh di atas baris per baris, sambil
            menyorot baris yang sedang dibahas. Penjelasan memakai materi
            pelajaran yang sudah kamu baca.
          </p>
        ) : stepIndex === -1 ? (
          <p className="text-sm leading-relaxed text-ink">{narration.intro}</p>
        ) : currentStep ? (
          <div>
            <p className="overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13px] text-ink">
              {currentStep.lineText}
            </p>
            {currentStep.explanation ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {currentStep.entryTerm ? (
                  <span className="font-semibold text-ink">
                    {currentStep.entryTerm}:{" "}
                  </span>
                ) : null}
                {currentStep.explanation}
              </p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Baris ini tidak punya penjelasan khusus di kamus.
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
