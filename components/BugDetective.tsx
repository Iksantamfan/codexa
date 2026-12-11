"use client";

import { useEffect, useRef, useState } from "react";
import CodeMirrorEditor from "./CodeMirrorEditor";
import FriendlyErrorText from "./FriendlyErrorText";
import HintSteps from "./HintSteps";
import { Badge } from "./ui";
import type { BugCase } from "@/lib/bug-cases";
import { BUG_LEVEL_LABEL } from "@/lib/bug-cases";
import {
  gradeChallenge,
  renderedTextForChallenge,
  type GradeResult,
} from "@/lib/grade-challenge";
import {
  loadBugCaseSolved,
  saveBugCaseSolved,
} from "@/lib/bug-progress";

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

function formatExpected(value: unknown): string {
  if (typeof value === "string") return `"${value}"`;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

export default function BugDetective({ bugCase }: { bugCase: BugCase }) {
  const draftKey = `codexa-bug-draft-${bugCase.id}`;
  const [code, setCode] = useState(bugCase.buggyCode);
  const [editorKey, setEditorKey] = useState(0);
  const [results, setResults] = useState<GradeResult[] | null>(null);
  const [grading, setGrading] = useState(false);
  const [graded, setGraded] = useState(false);
  const [solvedBefore, setSolvedBefore] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const codeRef = useRef(code);
  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  // Muat draft dari localStorage setelah mount. Editor di-remount
  // sekali supaya dokumennya pasti berisi draft, bukan kode rusak.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved !== null && saved !== bugCase.buggyCode) {
        setCode(saved);
        setEditorKey((k) => k + 1);
      }
      if (loadBugCaseSolved(bugCase.id)) setSolvedBefore(true);
    } catch {
      // Penyimpanan tidak tersedia, pakai kode rusak.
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
      bugCase.language === "javascript"
        ? ""
        : renderedTextForChallenge(codeRef.current, bugCase.language);
    const gradedResults = await gradeChallenge(
      codeRef.current,
      rendered,
      bugCase.tests,
    );
    const passed =
      gradedResults.length > 0 && gradedResults.every((r) => r.passed);
    setResults(gradedResults);
    setGraded(true);
    setGrading(false);
    if (passed) {
      saveBugCaseSolved(bugCase.id);
      setSolvedBefore(true);
      setSavedNote(
        solvedBefore
          ? "Kasus ini sudah pernah kamu pecahkan sebelumnya."
          : `Bug ketemu! Kamu dapat ${bugCase.xp} XP.`,
      );
    } else {
      setSavedNote(
        "Bug-nya belum ketemu, cek hasil test di bawah lalu coba lagi.",
      );
    }
  };

  const reset = () => {
    setCode(bugCase.buggyCode);
    setResults(null);
    setGraded(false);
    setSavedNote("");
    setEditorKey((k) => k + 1);
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Abaikan.
    }
  };

  const isJs = bugCase.language === "javascript";
  const userPreviewDoc = isJs ? null : buildPreviewDoc(code, bugCase.language);
  const targetPreviewDoc = isJs
    ? null
    : buildPreviewDoc(bugCase.fixedCode, bugCase.language);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{BUG_LEVEL_LABEL[bugCase.level]}</Badge>
        <span
          className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium"
          style={LANGUAGE_CHIP[bugCase.language]}
        >
          {LANGUAGE_LABEL[bugCase.language]}
        </span>
        <Badge tone="soft">{bugCase.xp} XP</Badge>
        {solvedBefore ? <Badge tone="accent">Sudah terpecahkan</Badge> : null}
      </div>

      <div className="rounded-card border border-line bg-surface p-5">
        <p className="text-xs font-semibold text-muted">Gejala yang terlihat</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink sm:text-base">
          {bugCase.symptom}
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold text-muted">
          Target yang seharusnya
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {bugCase.targetNote}
        </p>
        {targetPreviewDoc !== null ? (
          <iframe
            title="Preview target yang seharusnya"
            sandbox="allow-scripts"
            srcDoc={targetPreviewDoc}
            className="mt-2 h-56 w-full rounded-card border border-line bg-white"
          />
        ) : (
          <ul className="mt-2 space-y-1.5">
            {bugCase.tests.map((test) => (
              <li
                key={test.label}
                className="rounded-lg bg-surface-soft px-3 py-2 text-sm text-ink-soft"
              >
                {test.label}
                {test.expected !== undefined ? (
                  <span className="text-muted">
                    {" "}
                    (hasil yang diharapkan: {formatExpected(test.expected)})
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line">
        <CodeMirrorEditor
          key={editorKey}
          fileId={`bug-${bugCase.id}`}
          fileName={`${bugCase.id}.${bugCase.language === "javascript" ? "js" : bugCase.language}`}
          language={bugCase.language}
          initialContent={code}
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
          {grading ? "Memeriksa..." : "Periksa perbaikan"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
        >
          Reset ke kode rusak
        </button>
      </div>

      <HintSteps hints={bugCase.hints} />

      {userPreviewDoc !== null ? (
        <div>
          <p className="text-xs font-semibold text-muted">Preview kodemu</p>
          <iframe
            title="Preview hasil kode"
            sandbox="allow-scripts"
            srcDoc={userPreviewDoc}
            onLoad={() => setPreviewLoaded(true)}
            className="mt-2 h-56 w-full rounded-card border border-line bg-white"
          />
          {!previewLoaded ? (
            <p className="mt-2 text-xs text-muted">Memuat preview, sebentar.</p>
          ) : null}
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Bandingkan dengan preview target di atas. Kalau sudah sama, bug-nya
            ketemu.
          </p>
        </div>
      ) : null}

      <div>
        <p className="text-xs font-semibold text-muted">Test case</p>
        <ul className="mt-2 space-y-2">
          {bugCase.tests.map((test, i) => {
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
                    <FriendlyErrorText
                      raw={result.error}
                      className="block text-xs text-danger"
                    />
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
          {allPassed ? `Semua test lolos. ${savedNote}` : savedNote}
        </div>
      ) : null}

      {graded ? (
        <div className="rounded-card border border-line p-5">
          <h2 className="text-sm font-semibold text-ink">Penjelasan</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            {bugCase.explanation}
          </p>
        </div>
      ) : null}
    </div>
  );
}
