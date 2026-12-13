"use client";

import { useEffect, useRef, useState } from "react";
import type { QuizQuestion } from "@/lib/curriculum";
import { loadQuizLocal, saveQuizLocal } from "@/lib/quiz-progress";
import { saveQuizResultRemote } from "@/lib/supabase/sync";

/**
 * Kuis per pelajaran: satu soal dijawab dan diperiksa pada satu waktu,
 * penjelasan langsung tampil setelah jawaban diperiksa. Skor disimpan
 * ke akun (Supabase) bila sudah masuk, kalau tidak disimpan di perangkat.
 */

export default function KnowledgeCheck({
  quiz,
  pathId,
  lessonId,
  onQuizDone,
  onQuestionChecked,
}: {
  quiz: QuizQuestion[];
  pathId: string;
  lessonId: string;
  onQuizDone?: (score: number, total: number) => void;
  /** Dipanggil tiap soal pertama kali diperiksa, untuk pencatatan ulang. */
  onQuestionChecked?: (index: number, correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<(number | null)[]>(
    () => quiz.map(() => null),
  );
  const [checked, setChecked] = useState<boolean[]>(() =>
    quiz.map(() => false),
  );
  const [lastScore, setLastScore] = useState<{
    score: number;
    total: number;
  } | null>(null);
  const [savedToAccount, setSavedToAccount] = useState<boolean | null>(null);
  // Kunci simpan terakhir: skor yang sama untuk kuis yang sama tidak
  // disimpan dua kali, tapi jawab ulang (checked/score berubah) tetap
  // tersimpan. Sebelumnya savedRef boolean sekali-set membuat jawab
  // ulang tidak pernah tersimpan lagi.
  const savedKeyRef = useRef<string | null>(null);

  // Muat skor tersimpan setelah mount dan saat pelajaran berganti, supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const prev = loadQuizLocal(pathId, lessonId);
    if (prev) setLastScore({ score: prev.score, total: prev.total });
    setSavedToAccount(null);
  }, [pathId, lessonId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const allChecked = checked.every(Boolean);
  const score = quiz.reduce(
    (sum, q, i) => sum + (checked[i] && selected[i] === q.answer ? 1 : 0),
    0,
  );
  // Callback onQuizDone disimpan di ref supaya efek simpan tidak
  // bergantung pada identitas fungsi inline dari parent (yang berubah
  // tiap render dan bisa memicu simpan berulang).
  const onQuizDoneRef = useRef(onQuizDone);
  useEffect(() => {
    onQuizDoneRef.current = onQuizDone;
  });

  useEffect(() => {
    if (!allChecked) return;
    const saveKey = `${pathId}/${lessonId}|${score}/${quiz.length}|${checked.join(",")}`;
    if (savedKeyRef.current === saveKey) return;
    savedKeyRef.current = saveKey;
    const result = { score, total: quiz.length, at: new Date().toISOString() };
    saveQuizLocal(pathId, lessonId, result);
    setLastScore({ score, total: quiz.length });
    // Kirim jawaban per soal ke server, skor dihitung di sana. Jangan
    // kirim skor dari client, karena skor client bisa ditulis tangan.
    const answers = quiz.map(
      (q, i) => checked[i] === true && selected[i] === q.answer,
    );
    saveQuizResultRemote(pathId, lessonId, answers).then((ok) =>
      setSavedToAccount(ok),
    );
    onQuizDoneRef.current?.(score, quiz.length);
  }, [allChecked, score, quiz.length, checked, pathId, lessonId]);

  const checkQuestion = (index: number) => {
    if (selected[index] === null || checked[index]) return;
    setChecked((prev) => prev.map((c, i) => (i === index ? true : c)));
    onQuestionChecked?.(index, selected[index] === quiz[index].answer);
  };

  const retryQuestion = (index: number) => {
    setSelected((prev) => prev.map((s, i) => (i === index ? null : s)));
    setChecked((prev) => prev.map((c, i) => (i === index ? false : c)));
    setSavedToAccount(null);
  };

  return (
    <section aria-label="Kuis pemahaman" className="flex flex-col gap-5">
      <div>
        <h2 className="text-base font-semibold text-ink">Cek pemahamanmu</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Jawab tiap soal, lalu periksa. Penjelasan langsung muncul supaya
          kamu tahu kenapa jawabannya begitu.
        </p>
        {lastScore && !allChecked ? (
          <p className="mt-2 text-sm text-muted">
            Skor terakhirmu di pelajaran ini: {lastScore.score} dari{" "}
            {lastScore.total} benar.
          </p>
        ) : null}
      </div>

      {quiz.map((question, qi) => {
        const isChecked = checked[qi];
        const isCorrect = isChecked && selected[qi] === question.answer;
        return (
          <fieldset
            key={qi}
            className={`rounded-card border p-5 sm:p-6 ${
              isChecked
                ? isCorrect
                  ? "border-accent bg-accent-soft/30"
                  : "border-line bg-surface"
                : "border-line bg-surface"
            }`}
          >
            <legend className="sr-only">Soal {qi + 1}</legend>
            <p className="text-xs font-semibold text-muted">
              Soal {qi + 1} dari {quiz.length}
            </p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink sm:text-base">
              {question.question}
            </p>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label={`Pilihan jawaban soal ${qi + 1}`}>
              {question.options.map((option, oi) => {
                const isChosen = selected[qi] === oi;
                const isAnswer = oi === question.answer;
                return (
                  <label
                    key={oi}
                    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-colors ${
                      isChecked && isAnswer
                        ? "border-accent bg-accent-soft font-medium text-accent-ink"
                        : isChecked && isChosen && !isCorrect
                          ? "border-danger bg-danger-soft text-danger"
                          : isChosen
                            ? "border-accent bg-accent-soft/50 text-ink"
                            : "border-line bg-surface text-ink-soft hover:border-line-strong"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`quiz-${pathId}-${lessonId}-${qi}`}
                      checked={isChosen}
                      disabled={isChecked}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.map((s, i) => (i === qi ? oi : s)),
                        )
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                    />
                    <span>
                      {option}
                      {isChecked && isAnswer ? (
                        <span className="ml-2 text-xs font-semibold">
                          Jawaban benar
                        </span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>
            {isChecked ? (
              <div className="mt-4">
                <p
                  className={`text-sm font-semibold ${
                    isCorrect ? "text-accent-ink" : "text-danger"
                  }`}
                >
                  {isCorrect
                    ? "Benar."
                    : "Belum tepat. Jawaban yang benar ditandai di atas."}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  {question.explanation}
                </p>
                {!isCorrect ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Soal ini masuk daftar ulang, muncul lagi besok di
                    dashboard.
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => retryQuestion(qi)}
                  className="mt-3 min-h-11 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  Coba lagi soal ini
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => checkQuestion(qi)}
                disabled={selected[qi] === null}
                className="mt-4 min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cek jawaban
              </button>
            )}
          </fieldset>
        );
      })}

      {allChecked ? (
        <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <p className="text-sm font-semibold text-ink">
            Kamu menjawab {score} dari {quiz.length} soal dengan benar.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {score === quiz.length
              ? "Semua benar, lanjut ke pelajaran berikutnya."
              : "Soal yang belum tepat bisa dicoba lagi di atas. Penjelasannya sudah tampil."}
          </p>
          <p className="mt-2 text-xs text-muted">
            {savedToAccount === true
              ? "Hasil kuis tersimpan di akunmu."
              : savedToAccount === false
                ? "Hasil kuis tersimpan di perangkat ini."
                : "Menyimpan hasil kuis."}
          </p>
        </div>
      ) : null}
    </section>
  );
}
