"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, SectionTitle } from "@/components/ui";
import { getLesson, type QuizQuestion } from "@/lib/curriculum";
import {
  answerReviewNow,
  daysBetween,
  dueItems,
  dueLabel,
  loadReview,
  nextDueInfo,
  nextReviewLabel,
  parseLessonKey,
  todayStr,
  REVIEW_KEY,
  type ReviewItem,
} from "@/lib/review";

/**
 * Kartu "Saatnya mengulang" di dashboard. Menampilkan butir yang sudah
 * jatuh tempo (maksimal 5), masing-masing bisa dijawab langsung di kartu.
 * Butir yang sudah dijawab tetap terlihat dengan penjelasannya sampai
 * halaman dimuat ulang, dan antrean diisi ulang dari simpanan.
 */

type Row = {
  item: ReviewItem;
  answered: { correct: boolean; nextLabel: string } | null;
};

function whenLabel(due: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || Number.isNaN(Date.parse(`${due}T00:00:00`))) {
    return due;
  }
  const diff = daysBetween(todayStr(), due);
  if (diff <= 0) return "hari ini";
  if (diff === 1) return "besok";
  if (diff <= 14) return `dalam ${diff} hari`;
  return new Date(`${due}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}

function ReviewQuestion({
  question,
  onAnswered,
}: {
  question: QuizQuestion;
  onAnswered: (correct: boolean) => string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{
    correct: boolean;
    nextLabel: string;
  } | null>(null);

  const check = () => {
    if (selected === null || result) return;
    const correct = selected === question.answer;
    const nextLabel = onAnswered(correct);
    setResult({ correct, nextLabel });
  };

  return (
    <div className="mt-3">
      <div className="space-y-2" role="radiogroup" aria-label="Pilihan jawaban">
        {question.options.map((option, oi) => {
          const isChosen = selected === oi;
          const isAnswer = oi === question.answer;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isChosen}
              disabled={result !== null}
              onClick={() => setSelected(oi)}
              className={`flex min-h-11 w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm leading-relaxed transition-colors ${
                result && isAnswer
                  ? "border-accent bg-accent-soft font-medium text-accent-ink"
                  : result && isChosen && !result.correct
                    ? "border-danger bg-danger-soft text-danger"
                    : isChosen
                      ? "border-accent bg-accent-soft/50 text-ink"
                      : "border-line bg-surface text-ink-soft hover:border-line-strong"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                  isChosen ? "border-accent bg-accent text-white" : "border-line text-muted"
                }`}
                aria-hidden="true"
              >
                {String.fromCharCode(65 + oi)}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      {result ? (
        <div
          className={`mt-3 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
            result.correct
              ? "bg-accent-soft text-accent-ink"
              : "bg-danger-soft text-danger"
          }`}
        >
          <p className="font-semibold">
            {result.correct ? "Benar." : "Belum tepat."}
          </p>
          <p className="mt-1">{question.explanation}</p>
          <p className="mt-1 text-xs font-medium">{result.nextLabel}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={check}
          disabled={selected === null}
          className="mt-3 min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cek jawaban
        </button>
      )}
    </div>
  );
}

export default function ReviewCard() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [next, setNext] = useState<{ due: string; count: number } | null>(null);

  // Muat daftar ulang setelah mount supaya HTML server dan hasil
  // hydrate pertama tetap sama. Dengarkan juga perubahan dari tab lain.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const reload = () => {
      const state = loadReview();
      const due = dueItems(state);
      setRows(due.map((item) => ({ item, answered: null })));
      setNext(nextDueInfo(state));
    };
    reload();
    const onStorage = (event: StorageEvent) => {
      if (event.key === REVIEW_KEY) reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  /** Jawab satu butir, tandai hasilnya, lalu isi ulang antrean. */
  const answerRow = (id: string, correct: boolean): string => {
    const updated = answerReviewNow(id, correct);
    const nextLabel = updated ? nextReviewLabel(updated) : "";
    // Semua pembacaan simpanan dilakukan di luar updater setRows:
    // sebelumnya answerReviewNow + loadReview dipanggil di dalam
    // updater (efek samping ganda, updater tidak murni).
    const freshState = loadReview();
    const freshDue = dueItems(freshState);
    const nextInfo = nextDueInfo(freshState);
    setRows((prev) => {
      if (!prev) return prev;
      const knownIds = new Set(prev.map((row) => row.item.id));
      const marked = prev.map((row) =>
        row.item.id === id
          ? { ...row, answered: { correct, nextLabel } }
          : row,
      );
      const pendingCount = marked.filter((row) => !row.answered).length;
      // Butir yang baru dijawab dikecualikan eksplisit: walau due-nya
      // masih hari ini, ia tidak boleh kembali ke antrean.
      const fresh = freshDue
        .filter((item) => !knownIds.has(item.id) && item.id !== id)
        .slice(0, Math.max(0, 5 - pendingCount))
        .map((item) => ({ item, answered: null as Row["answered"] }));
      return [...marked, ...fresh];
    });
    setNext(nextInfo);
    return nextLabel;
  };

  if (rows === null) return null;
  const hasDue = rows.length > 0;
  if (!hasDue && !next) return null;

  return (
    <section>
      <SectionTitle
        title="Saatnya mengulang"
        subtitle="Materi yang pernah salah muncul lagi supaya benar-benar ingat."
      />
      <Card className="p-5">
        {!hasDue && next ? (
          <div>
            <p className="text-sm font-semibold text-ink">
              Tidak ada yang perlu diulang hari ini.
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Berikutnya {whenLabel(next.due)}: {next.count} materi.
            </p>
          </div>
        ) : null}
        {hasDue ? (
          <ul className="space-y-5">
            {rows.map((row) => {
              const parsed = parseLessonKey(row.item.lessonKey);
              const found = parsed
                ? getLesson(parsed.pathId, parsed.lessonId)
                : undefined;
              if (!found) return null;
              const { path, lesson } = found;
              const question =
                row.item.kind === "quiz" && row.item.questionIndex !== null
                  ? lesson.quiz?.[row.item.questionIndex]
                  : undefined;
              if (row.item.kind === "quiz" && !question) return null;
              const isOpen = openId === row.item.id;
              const lessonHref = `/learn/${path.id}/${lesson.id}`;
              return (
                <li
                  key={row.item.id}
                  className="border-b border-line pb-5 last:border-b-0 last:pb-0"
                >
                  <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span>{lesson.title}</span>
                    <span>{dueLabel(row.item.due)}</span>
                  </p>
                  {row.item.kind === "quiz" && question ? (
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
                      {question.question}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
                      Latihan di pelajaran ini belum lolos setelah 3 kali
                      coba.
                    </p>
                  )}
                  {row.item.kind === "quiz" && question ? (
                    isOpen ? (
                      <ReviewQuestion
                        question={question}
                        onAnswered={(correct) =>
                          answerRow(row.item.id, correct)
                        }
                      />
                    ) : row.answered ? (
                      <p className="mt-2 text-sm text-muted">
                        Sudah dijawab. {row.answered.nextLabel}.
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setOpenId(row.item.id)}
                        className="mt-3 min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                      >
                        Jawab sekarang
                      </button>
                    )
                  ) : null}
                  <Link
                    href={lessonHref}
                    className="mt-2 inline-block text-sm font-medium text-accent underline decoration-line underline-offset-4 hover:decoration-accent"
                  >
                    Buka pelajaran
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </Card>
    </section>
  );
}
