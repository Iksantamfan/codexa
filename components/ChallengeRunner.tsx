"use client";

import { useEffect, useRef, useState } from "react";
import CodeMirrorEditor from "./CodeMirrorEditor";
import { Badge } from "./ui";
import type { Challenge } from "@/lib/challenges";
import { LEVEL_LABEL } from "@/lib/challenges";
import {
  gradeChallenge,
  renderedTextForChallenge,
  type GradeResult,
} from "@/lib/grade-challenge";
import {
  loadChallengeResult,
  saveChallengeResult,
} from "@/lib/challenge-progress";
import { saveSubmissionRemote } from "@/lib/challenge-submissions";

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

const LANGUAGE_CHIP: Record<string, { background: string; color: string }> = {
  html: { background: "#fff7ed", color: "#9a3412" },
  css: { background: "#eff6ff", color: "#1d4ed8" },
  javascript: { background: "#fefce8", color: "#854d0e" },
};

function buildPreviewDoc(code: string, language: string): string {
  if (language === "css") {
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33} ${code}</style></head><body><h1>Judul contoh</h1><p>Ini paragraf contoh untuk melihat hasil CSS kamu.</p><a href="#">Contoh link</a></body></html>`;
  }
  if (/<!doctype|<html/i.test(code)) return code;
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;color:#221d33}</style></head><body>${code}</body></html>`;
}

export default function ChallengeRunner({ challenge }: { challenge: Challenge }) {
  const draftKey = `codexa-challenge-draft-${challenge.id}`;
  const [code, setCode] = useState(challenge.starterCode);
  const [results, setResults] = useState<GradeResult[] | null>(null);
  const [grading, setGrading] = useState(false);
  const [graded, setGraded] = useState(false);
  const [passedBefore, setPassedBefore] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const codeRef = useRef(code);
  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  // Muat draft dari localStorage setelah mount, bukan saat render awal,
  // supaya HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved !== null) setCode(saved);
      const prev = loadChallengeResult(challenge.id);
      if (prev?.passed) setPassedBefore(true);
    } catch {
      // Penyimpanan tidak tersedia, pakai starter code.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    try {
      window.localStorage.setItem(draftKey, code);
    } catch {
      // Abaikan, draft sesi ini tetap tampil.
    }
  }, [code, draftKey]);

  const allPassed =
    results !== null &&
    results.length > 0 &&
    results.every((r) => r.passed);

  const run = async () => {
    if (grading) return;
    setGrading(true);
    setPreviewLoaded(false);
    const rendered =
      challenge.language === "javascript"
        ? ""
        : renderedTextForChallenge(codeRef.current, challenge.language);
    const graded = await gradeChallenge(
      codeRef.current,
      rendered,
      challenge.tests,
    );
    const passed = graded.length > 0 && graded.every((r) => r.passed);
    const passedCount = graded.filter((r) => r.passed).length;
    setResults(graded);
    setGraded(true);
    setGrading(false);
    saveChallengeResult(challenge.id, {
      passed,
      passedTests: passedCount,
      totalTests: graded.length,
      code: codeRef.current,
      at: new Date().toISOString(),
    });
    if (passed) {
      setPassedBefore(true);
      setSavedNote(
        passedBefore
          ? "Tantangan ini sudah pernah lolos sebelumnya."
          : `Lolos! Kamu dapat ${challenge.xp} XP.`,
      );
    } else {
      setSavedNote("Belum lolos, cek hasil test di bawah lalu coba lagi.");
    }
    void saveSubmissionRemote(
      challenge.id,
      codeRef.current,
      passed,
      passedCount,
      graded.length,
    );
  };

  const reset = () => {
    setCode(challenge.starterCode);
    setResults(null);
    setGraded(false);
    setSavedNote("");
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Abaikan.
    }
  };

  const previewDoc =
    challenge.language === "javascript" ? null : buildPreviewDoc(code, challenge.language);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{LEVEL_LABEL[challenge.level]}</Badge>
        <span
          className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium"
          style={LANGUAGE_CHIP[challenge.language]}
        >
          {LANGUAGE_LABEL[challenge.language]}
        </span>
        <Badge tone="soft">{challenge.xp} XP</Badge>
        {passedBefore ? <Badge tone="accent">Sudah lolos</Badge> : null}
      </div>

      <p className="max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {challenge.instructions}
      </p>

      <div className="overflow-hidden rounded-2xl border border-line">
        <CodeMirrorEditor
          fileId={challenge.id}
          fileName={`${challenge.id}.${challenge.language === "javascript" ? "js" : challenge.language}`}
          language={challenge.language}
          initialContent={challenge.starterCode}
          onChange={setCode}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={run}
          disabled={grading}
          className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {grading ? "Menilai..." : "Periksa jawaban"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
        >
          Reset kode
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
          aria-expanded={showHint}
        >
          {showHint ? "Sembunyikan petunjuk" : "Lihat petunjuk"}
        </button>
      </div>

      {showHint ? (
        <p className="rounded-lg bg-accent-soft px-4 py-3 text-sm leading-relaxed text-accent-ink">
          Petunjuk: {challenge.hint}
        </p>
      ) : null}

      {previewDoc !== null ? (
        <div>
          <p className="text-xs font-semibold text-muted">Preview</p>
          <iframe
            title="Preview hasil kode"
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            onLoad={() => setPreviewLoaded(true)}
            className="mt-2 h-56 w-full rounded-card border border-line bg-white"
          />
          {!previewLoaded ? (
            <p className="mt-2 text-xs text-muted">Memuat preview, sebentar.</p>
          ) : null}
        </div>
      ) : null}

      <div>
        <p className="text-xs font-semibold text-muted">Test case</p>
        <ul className="mt-2 space-y-2">
          {challenge.tests.map((test, i) => {
            const result = results?.[i];
            return (
              <li
                key={test.label}
                className="flex items-start gap-2.5 text-sm leading-relaxed"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    result
                      ? result.passed
                        ? "bg-accent-soft text-accent-ink"
                        : "bg-danger-soft text-danger"
                      : "bg-surface-soft text-muted"
                  }`}
                  aria-hidden="true"
                >
                  {result ? (result.passed ? "✓" : "✕") : "·"}
                </span>
                <span className="text-ink-soft">
                  {test.label}
                  {result && !result.passed && result.error ? (
                    <span className="block text-xs text-danger">
                      {result.error}
                    </span>
                  ) : null}
                  {result && !result.passed && result.actual !== undefined ? (
                    <span className="block text-xs text-muted">
                      Hasil kodemu: {result.actual}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {graded ? (
        <div
          className={`rounded-lg px-4 py-3 text-sm leading-relaxed ${
            allPassed
              ? "bg-accent-soft font-medium text-accent-ink"
              : "bg-surface-soft text-ink-soft"
          }`}
        >
          {allPassed
            ? `Semua test lolos. ${savedNote}`
            : savedNote}
        </div>
      ) : null}

      {graded ? (
        <div className="rounded-card border border-line p-5">
          <h2 className="text-sm font-semibold text-ink">Penjelasan</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            {challenge.explanation}
          </p>
        </div>
      ) : null}
    </div>
  );
}
