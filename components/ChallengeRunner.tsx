"use client";

import { useEffect, useRef, useState } from "react";
import CodeMirrorEditor from "./CodeMirrorEditor";
import FriendlyErrorText from "./FriendlyErrorText";
import HintSteps from "./HintSteps";
import { Badge } from "./ui";
import type { Challenge } from "@/lib/challenges";
import {
  buildSimplePreviewDoc,
  CODE_LANGUAGE_CHIP,
  CODE_LANGUAGE_LABEL,
  LEVEL_LABEL,
} from "@/lib/challenges";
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

export default function ChallengeRunner({
  challenge,
  onResult,
}: {
  challenge: Challenge;
  /** Dipanggil tiap selesai dinilai, dipakai Duel Kode untuk melapor progres ke lawan. */
  onResult?: (result: {
    passed: boolean;
    passedTests: number;
    totalTests: number;
  }) => void;
}) {
  const draftKey = `codexa-challenge-draft-${challenge.id}`;
  const [code, setCode] = useState(challenge.starterCode);
  const [editorKey, setEditorKey] = useState(0);
  const [results, setResults] = useState<GradeResult[] | null>(null);
  const [grading, setGrading] = useState(false);
  const [graded, setGraded] = useState(false);
  const [passedBefore, setPassedBefore] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const codeRef = useRef(code);
  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  // Muat draft dari localStorage setelah mount, bukan saat render awal,
  // supaya HTML server dan hasil hydrate pertama tetap sama. Editor
  // di-remount sekali supaya dokumennya pasti berisi draft, bukan
  // starter code (pola yang sama seperti BugDetective).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved !== null && saved !== challenge.starterCode) {
        setCode(saved);
        setEditorKey((k) => k + 1);
      }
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
    onResult?.({ passed, passedTests: passedCount, totalTests: graded.length });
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
    setEditorKey((k) => k + 1);
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Abaikan.
    }
  };

  const previewDoc =
    challenge.language === "javascript"
      ? null
      : buildSimplePreviewDoc(code, challenge.language);

  // Preview baru berarti belum dimuat: reset penanda supaya tulisan
  // "Memuat preview" tidak tertinggal dari preview sebelumnya.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setPreviewLoaded(false);
  }, [previewDoc]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{LEVEL_LABEL[challenge.level]}</Badge>
        <span
          className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium"
          style={CODE_LANGUAGE_CHIP[challenge.language]}
        >
          {CODE_LANGUAGE_LABEL[challenge.language]}
        </span>
        <Badge tone="soft">{challenge.xp} XP</Badge>
        {passedBefore ? <Badge tone="accent">Sudah lolos</Badge> : null}
      </div>

      <p className="max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {challenge.instructions}
      </p>

      <div className="overflow-hidden rounded-2xl border border-line">
        <CodeMirrorEditor
          key={editorKey}
          fileId={challenge.id}
          fileName={`${challenge.id}.${challenge.language === "javascript" ? "js" : challenge.language}`}
          language={challenge.language}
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
          {grading ? "Menilai..." : "Periksa jawaban"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-soft"
        >
          Reset kode
        </button>
      </div>

      <HintSteps hints={challenge.hints} />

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
                <span className="sr-only">
                  {result
                    ? result.passed
                      ? "Lolos"
                      : "Belum lolos"
                    : "Belum dinilai"}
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
