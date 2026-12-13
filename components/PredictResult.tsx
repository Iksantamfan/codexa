"use client";

import { useEffect, useRef, useState } from "react";
import type { LessonExample, LessonPrediction } from "@/lib/curriculum";
import {
  CSS_SAMPLE_BODY,
  buildTargetSrcDoc,
} from "@/lib/compare-target";
import { PREDICT_SOURCE, buildPredictSrcDoc } from "@/lib/predict";

/**
 * Tebak Hasil Sebelum Jalan: tebak hasil kode contoh dulu, baru
 * jalankan contohnya dan bandingkan. Tebakan salah tidak mengurangi
 * progres, ini latihan supaya pengguna paham alur kodenya.
 * Hanya tampil di pelajaran yang punya prediction.
 */

export default function PredictResult({
  prediction,
  example,
}: {
  prediction: LessonPrediction;
  example: LessonExample;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [actualText, setActualText] = useState<string | null>(null);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const jsIframeRef = useRef<HTMLIFrameElement | null>(null);
  const isJs = example.language === "javascript";
  const isCorrect = revealed && selected === prediction.answer;
  const correctOption = prediction.options[prediction.answer] ?? "";

  // Kalau contoh berganti (pelajaran lain), hasil lama tidak boleh
  // tertinggal: reset tebakan dan output.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setSelected(null);
    setRevealed(false);
    setActualText(null);
    setSrcDoc(null);
  }, [example.code, example.language, prediction.prompt]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Tangkap output console dari iframe contoh (hanya JavaScript).
  // Pesan hanya diterima dari iframe komponen ini, bukan dari
  // iframe lain di halaman yang memakai source yang sama.
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.source !== jsIframeRef.current?.contentWindow) return;
      const data = event.data as {
        source?: string;
        type?: string;
        text?: string;
      } | null;
      if (!data || data.source !== PREDICT_SOURCE || data.type !== "output")
        return;
      setActualText(typeof data.text === "string" ? data.text : "");
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const runExample = () => {
    if (selected === null) return;
    setRevealed(true);
    if (isJs) {
      setActualText(null);
      setSrcDoc(buildPredictSrcDoc(example.code));
    } else {
      setSrcDoc(
        buildTargetSrcDoc(
          example.code,
          example.language as "html" | "css",
          CSS_SAMPLE_BODY,
        ),
      );
    }
  };

  const retry = () => {
    setSelected(null);
    setRevealed(false);
    setActualText(null);
    setSrcDoc(null);
  };

  return (
    <section aria-label="Tebak hasil sebelum jalan">
      <h2 className="text-lg font-bold tracking-tight text-ink">
        Tebak hasil sebelum jalan
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Sebelum contohnya dijalankan, tebak dulu hasilnya. Tebakan salah
        tidak mengurangi progres, ini latihan supaya kamu paham alurnya.
      </p>

      <fieldset
        className={`mt-3 rounded-card border p-5 sm:p-6 ${
          revealed
            ? isCorrect
              ? "border-accent bg-accent-soft/30"
              : "border-line bg-surface"
            : "border-line bg-surface"
        }`}
      >
        <legend className="sr-only">Tebakan hasil contoh</legend>
        <p className="text-sm font-semibold leading-relaxed text-ink sm:text-base">
          {prediction.prompt}
        </p>
        <div
          className="mt-4 space-y-2"
          role="radiogroup"
          aria-label="Pilihan tebakan"
        >
          {prediction.options.map((option, oi) => {
            const isChosen = selected === oi;
            const isAnswer = oi === prediction.answer;
            return (
              <label
                key={option}
                className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-colors ${
                  revealed && isAnswer
                    ? "border-accent bg-accent-soft font-medium text-accent-ink"
                    : revealed && isChosen && !isCorrect
                      ? "border-danger bg-danger-soft text-danger"
                      : isChosen
                        ? "border-accent bg-accent-soft/50 text-ink"
                        : "border-line bg-surface text-ink-soft hover:border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name={`predict-${example.language}`}
                  checked={isChosen}
                  disabled={revealed}
                  onChange={() => setSelected(oi)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                />
                <span className="whitespace-pre-wrap">{option}</span>
              </label>
            );
          })}
        </div>

        {!revealed ? (
          <button
            type="button"
            onClick={runExample}
            disabled={selected === null}
            className="mt-4 min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            Jalankan contoh dan bandingkan
          </button>
        ) : (
          <div className="mt-4">
            <p
              className={`text-sm font-semibold ${
                isCorrect ? "text-accent-ink" : "text-danger"
              }`}
            >
              {isCorrect
                ? "Benar, tebakanmu tepat."
                : `Belum tepat. Yang benar: ${correctOption}`}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {prediction.explanation}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-3 min-h-11 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Tebak lagi
            </button>
          </div>
        )}
      </fieldset>

      {revealed && srcDoc !== null ? (
        <div className="mt-3">
          <p className="text-xs font-semibold text-muted">
            {isJs ? "Hasil sebenarnya di console" : "Tampilan sebenarnya"}
          </p>
          {isJs ? (
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-card border border-line bg-surface px-4 py-3 font-mono text-[13px] leading-relaxed text-ink">
              {actualText === null ? "Menjalankan contoh, sebentar." : actualText}
            </pre>
          ) : (
            <iframe
              title="Tampilan contoh dari pelajaran"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="mt-2 h-56 w-full rounded-card border border-line bg-white"
            />
          )}
        </div>
      ) : null}
      {revealed && isJs ? (
        <iframe
          ref={jsIframeRef}
          title="Jalankan contoh JavaScript"
          aria-hidden="true"
          tabIndex={-1}
          sandbox="allow-scripts"
          srcDoc={srcDoc ?? ""}
          className="hidden"
        />
      ) : null}
    </section>
  );
}
