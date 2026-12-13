"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card, ProgressBar } from "@/components/ui";
import { getLesson } from "@/lib/curriculum";
import {
  buildPlacementResult,
  levelForScore,
  loadPlacement,
  placementQuestions,
  recommendedStart,
  savePlacement,
  subjectBreakdown,
  type PlacementResult,
} from "@/lib/placement";

/**
 * Tes Penempatan Cepat: 12 soal pilihan ganda, satu soal dalam satu
 * waktu, tanpa membocorkan benar/salah selama tes. Hasil disimpan di
 * perangkat dan tidak menghapus progres yang sudah ada.
 */

export default function PlacementTest() {
  const { progress } = useProgress();
  const questions = placementQuestions();
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"intro" | "test" | "result">("intro");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<(number | null)[]>(
    () => questions.map(() => null),
  );
  const [result, setResult] = useState<PlacementResult | null>(null);

  // Muat hasil tersimpan setelah mount, supaya HTML server dan hasil
  // hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMounted(true);
    const prev = loadPlacement();
    if (prev) {
      setResult(prev);
      setPhase("result");
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!mounted) {
    return (
      <Card className="p-5 sm:p-6">
        <p className="text-sm text-muted">Memuat tes penempatan.</p>
      </Card>
    );
  }

  const finish = () => {
    // Validasi ulang sebelum menyimpan: semua soal harus terjawab
    // dengan opsi yang sah, walau tombol normalnya sudah mencegah ini.
    if (selected.length !== questions.length) return;
    if (
      selected.some(
        (s, i) =>
          s === null ||
          s < 0 ||
          s >= (questions[i]?.question.options.length ?? 0),
      )
    ) {
      return;
    }
    const next = buildPlacementResult(selected);
    savePlacement(next);
    setResult(next);
    setPhase("result");
  };

  const retake = () => {
    setSelected(questions.map(() => null));
    setIndex(0);
    setPhase("test");
  };

  if (phase === "intro") {
    return (
      <div className="flex flex-col gap-6">
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">
            Tes Penempatan Cepat
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            12 soal pilihan ganda, sekitar 5 menit. Campuran HTML, CSS, dan
            JavaScript dari yang paling dasar. Jawabanmu menentukan dari mana
            kamu sebaiknya mulai belajar.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-soft">
            <li>
              Soal yang kamu jawab benar menandai pelajaran itu sebagai bisa
              dilewati. Pelajaran yang dilewati bukan pelajaran selesai,
              progres dan XP kamu tidak berubah.
            </li>
            <li>
              Kamu tetap boleh mengambil pelajaran yang dilewati kapan saja,
              dan penandaannya bisa dibatalkan di halaman Learn.
            </li>
            <li>
              Tes bisa diulang kapan saja. Hasil baru menggantikan hasil
              lama, tanpa menghapus progres belajar kamu.
            </li>
          </ul>
          <button
            type="button"
            onClick={() => setPhase("test")}
            className="mt-5 min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Mulai tes
          </button>
        </Card>
        {result ? (
          <Card className="p-5 sm:p-6">
            <p className="text-sm text-muted">
              Kamu sudah pernah mengikuti tes ini. Skor terakhir {result.score}{" "}
              dari {result.total} benar.
            </p>
            <button
              type="button"
              onClick={() => setPhase("result")}
              className="mt-3 min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Lihat hasil terakhir
            </button>
          </Card>
        ) : null}
      </div>
    );
  }

  if (phase === "test") {
    const current = questions[index];
    if (!current) return null;
    const isLast = index === questions.length - 1;
    return (
      <div className="flex flex-col gap-6">
        <div>
          <div className="flex justify-between text-xs text-muted">
            <span>
              Soal {index + 1} dari {questions.length}
            </span>
            <span>
              {current.pathId.toUpperCase()} - {current.lessonTitle}
            </span>
          </div>
          <div className="mt-2">
            <ProgressBar percent={((index + 1) / questions.length) * 100} />
          </div>
        </div>
        <fieldset className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <legend className="sr-only">Soal {index + 1}</legend>
          <p className="text-sm font-semibold leading-relaxed text-ink sm:text-base">
            {current.question.question}
          </p>
          <div
            className="mt-4 space-y-2"
            role="radiogroup"
            aria-label={`Pilihan jawaban soal ${index + 1}`}
          >
            {current.question.options.map((option, oi) => {
              const isChosen = selected[index] === oi;
              return (
                <label
                  key={option}
                  className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-colors ${
                    isChosen
                      ? "border-accent bg-accent-soft/50 font-medium text-ink"
                      : "border-line bg-surface text-ink-soft hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name={`placement-${index}`}
                    checked={isChosen}
                    onChange={() =>
                      setSelected((prev) =>
                        prev.map((s, i) => (i === index ? oi : s)),
                      )
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => setIndex((i) => i - 1)}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
            >
              Sebelumnya
            </button>
          ) : null}
          {isLast ? (
            <button
              type="button"
              onClick={finish}
              disabled={selected[index] === null}
              className="min-h-11 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              Lihat hasil
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIndex((i) => i + 1)}
              disabled={selected[index] === null}
              className="min-h-11 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              Lanjut
            </button>
          )}
        </div>
      </div>
    );
  }

  // Fase hasil.
  if (!result) return null;
  const level = levelForScore(result.score);
  const breakdown = subjectBreakdown(result.answers);
  const start = recommendedStart(result.skipped, progress.completed);
  const skippedLessons = result.skipped
    .map((key) => {
      const [pathId, lessonId] = key.split("/");
      const found = getLesson(pathId, lessonId);
      return found
        ? { pathId, lessonId, title: found.lesson.title }
        : null;
    })
    .filter((l): l is { pathId: string; lessonId: string; title: string } =>
      Boolean(l),
    );

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5 sm:p-6">
        <p className="text-xs font-semibold text-muted">
          Hasil tes penempatan
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
          {result.score} dari {result.total} benar
        </p>
        <p className="mt-2 flex items-center gap-2">
          <span className="text-base font-semibold text-ink">
            Level disarankan: {level.title}
          </span>
          <Badge>{level.id === "pemula" ? "Mulai dari dasar" : level.id === "dasar" ? "Dasar kuat" : "Siap lanjut"}</Badge>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {level.description}
        </p>
        <div className="mt-5 space-y-3">
          {breakdown.map((subject) => (
            <div key={subject.pathId}>
              <div className="flex justify-between text-xs text-muted">
                <span>{subject.title}</span>
                <span className="font-semibold text-ink">
                  {subject.correct}/{subject.total} benar
                </span>
              </div>
              <div className="mt-1">
                <ProgressBar
                  percent={
                    subject.total === 0
                      ? 0
                      : Math.round((subject.correct / subject.total) * 100)
                  }
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {start ? (
            <Link
              href={`/learn/${start.pathId}/${start.lessonId}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Mulai belajar: {start.title}
            </Link>
          ) : (
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              Lihat semua pelajaran
            </Link>
          )}
          <button
            type="button"
            onClick={retake}
            className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
          >
            Ulangi tes
          </button>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">
          Pelajaran yang bisa dilewati
        </h2>
        {skippedLessons.length === 0 ? (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Belum ada. Tidak apa-apa, mulai dari dasar justru paling aman.
            Kamu bisa mengulang tes ini kapan saja setelah belajar.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Pelajaran ini sudah kamu kuasai menurut tes. Bukan pelajaran
              selesai, dan kamu tetap boleh mengambilnya. Penandaannya bisa
              dibatalkan di halaman Learn.
            </p>
            <ul className="mt-3 divide-y divide-line">
              {skippedLessons.map((lesson) => (
                <li key={`${lesson.pathId}/${lesson.lessonId}`}>
                  <Link
                    href={`/learn/${lesson.pathId}/${lesson.lessonId}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm font-medium text-ink transition-colors hover:text-accent-ink"
                  >
                    <span>{lesson.title}</span>
                    <span className="shrink-0 text-xs text-muted">
                      Buka pelajaran
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">
          Pembahasan soal
        </h2>
        <ol className="mt-4 space-y-4">
          {questions.map((q, qi) => {
            const correct = result.answers[qi];
            return (
              <li
                key={`${q.pathId}/${q.lessonId}`}
                className="rounded-lg border border-line p-4"
              >
                <p className="text-xs font-semibold text-muted">
                  Soal {qi + 1} - {q.lessonTitle}
                </p>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-ink">
                  {q.question.question}
                </p>
                <p
                  className={`mt-1.5 text-sm font-semibold ${
                    correct ? "text-accent-ink" : "text-danger"
                  }`}
                >
                  {correct ? "Jawabanmu benar." : "Jawabanmu belum tepat."}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Jawaban benar:{" "}
                  {q.question.options[q.question.answer]}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {q.question.explanation}
                </p>
              </li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
}
