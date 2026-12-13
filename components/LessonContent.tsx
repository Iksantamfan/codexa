"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card } from "@/components/ui";
import CodeBlock from "@/components/CodeBlock";
import CodeNarrator from "@/components/CodeNarrator";
import CodeRunner from "@/components/CodeRunner";
import PredictResult from "@/components/PredictResult";
import KnowledgeCheck from "@/components/KnowledgeCheck";
import TapExercise from "@/components/TapExercise";
import {
  nextLessonAfter,
  prevLessonBefore,
  type Lesson,
  type Path,
} from "@/lib/curriculum";
import { XP_PER_LESSON } from "@/lib/progress";
import { loadQuizLocal } from "@/lib/quiz-progress";
import {
  recordExerciseFailNow,
  recordExercisePassNow,
  recordQuizWrongNow,
} from "@/lib/review";
import { recordQuizPatternNow } from "@/lib/error-patterns";
import {
  registerOneHandActions,
  unregisterOneHandActions,
} from "@/lib/one-hand";

/**
 * Halaman pelajaran split-view (master prompt bagian 6).
 * Panel kiri: penjelasan, tujuan, contoh, instruksi latihan.
 * Panel kanan: editor kode dengan tombol Jalankan, preview, dan cek.
 * Di bawah: kuis pemahaman, lalu kartu penyelesaian.
 * Di HP kedua panel menumpuk, materi dulu baru editor.
 */

const EXAMPLE_FILENAME: Record<string, string> = {
  html: "contoh.html",
  css: "contoh.css",
  javascript: "contoh.js",
};

export default function LessonContent({
  path,
  lesson,
}: {
  path: Path;
  lesson: Lesson;
}) {
  const { isDone, toggleLesson, isGuest } = useProgress();
  const done = isDone(path.id, lesson.id);
  const next = nextLessonAfter(path.id, lesson.id);
  const prev = prevLessonBefore(path.id, lesson.id);
  const lessonKey = `${path.id}/${lesson.id}`;
  const hasContent = Boolean(
    lesson.body || lesson.example || lesson.exercise || lesson.quiz,
  );
  const [exerciseDone, setExerciseDone] = useState(false);
  const [tapDone, setTapDone] = useState(false);
  const [narratedLine, setNarratedLine] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<{
    score: number;
    total: number;
  } | null>(null);

  // Muat status latihan dan kuis tersimpan setelah mount dan saat
  // pelajaran berganti, supaya HTML server dan hasil hydrate pertama
  // tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    // Reset dulu di awal efek: sebelumnya exerciseDone/tapDone/quizScore
    // tidak pernah di-reset saat pindah pelajaran, jadi status pelajaran
    // lama bisa terbawa ke pelajaran baru.
    setExerciseDone(false);
    setTapDone(false);
    setQuizScore(null);
    setNarratedLine(null);
    try {
      if (window.localStorage.getItem(`codexa-exercise-done-${lessonKey}`) === "1") {
        setExerciseDone(true);
      }
    } catch {
      // Abaikan.
    }
    try {
      setTapDone(
        lesson.tapExercise
          ? window.localStorage.getItem(`codexa-tapexercise-done-${lessonKey}`) === "1"
          : false,
      );
    } catch {
      setTapDone(false);
    }
    const prevQuiz = loadQuizLocal(path.id, lesson.id);
    if (prevQuiz) setQuizScore({ score: prevQuiz.score, total: prevQuiz.total });
    // lesson.tapExercise adalah objek baru tiap render parent; kehadiran
    // latihan tap sudah tercakup di lessonKey, jadi tidak masuk dep.
  }, [lessonKey, path.id, lesson.id]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Mode Satu Tangan: daftarkan navigasi pelajaran ke bilah bawah.
  // Tombol Sebelumnya/Berikutnya di bawah halaman tetap ada; bilah
  // bawah hanya memberi jalan pintas yang gampang dijangkau jempol.
  const prevHref = prev ? `/learn/${prev.path.id}/${prev.lesson.id}` : null;
  const nextHref = next ? `/learn/${next.path.id}/${next.lesson.id}` : null;
  // Aksi di-memo supaya register tidak dipanggil ulang dengan array
  // baru tiap render; registerOneHandActions sendiri sudah mengganti
  // (Map.set), bukan menambah, jadi tidak ada listener bocor.
  const oneHandActions = useMemo(() => {
    const actions = [];
    if (prevHref) {
      actions.push({
        id: "prev",
        label: "Sebelumnya",
        kind: "prev" as const,
        href: prevHref,
      });
    }
    if (nextHref) {
      actions.push({
        id: "next",
        label: "Berikutnya",
        kind: "next" as const,
        href: nextHref,
      });
    }
    return actions;
  }, [prevHref, nextHref]);
  useEffect(() => {
    registerOneHandActions("lesson-nav", oneHandActions);
    return () => unregisterOneHandActions("lesson-nav");
  }, [oneHandActions]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        {isGuest ? (
          <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-ink">
            Mode tamu, progres hanya tersimpan di perangkat ini
          </span>
        ) : (
          <Link
            href="/learn"
            className="text-sm font-medium text-accent hover:text-accent-strong"
          >
            ← Semua jalur belajar
          </Link>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge>Jalur {path.title}</Badge>
          <Badge>{lesson.minutes} menit</Badge>
          {done ? <Badge tone="accent">Selesai</Badge> : null}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {lesson.description}
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Yang akan kamu pelajari</h2>
        <ul className="mt-3 space-y-2.5">
          {lesson.objectives.map((objective) => (
            <li key={objective} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-ink">
                ✓
              </span>
              {objective}
            </li>
          ))}
        </ul>
      </Card>

      {hasContent ? (
        <>
          <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
            <div className="flex min-w-0 flex-col gap-8">
              {lesson.body?.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-lg font-bold tracking-tight text-ink">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, pi) => (
                    <p
                      key={`${section.heading}-${pi}`}
                      className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}

              {lesson.example ? (
                <section>
                  <h2 className="text-lg font-bold tracking-tight text-ink">Contoh</h2>
                  <div className="mt-3">
                    <CodeBlock
                      language={lesson.example.language}
                      code={lesson.example.code}
                      filename={EXAMPLE_FILENAME[lesson.example.language] ?? "contoh.txt"}
                      activeLine={narratedLine}
                    />
                  </div>
                  <CodeNarrator
                    example={lesson.example}
                    intro={lesson.example.note ?? lesson.description}
                    onActiveLineChange={setNarratedLine}
                  />
                  {lesson.example.note ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {lesson.example.note}
                    </p>
                  ) : null}
                </section>
              ) : null}

              {lesson.prediction && lesson.example ? (
                <PredictResult
                  key={lessonKey}
                  prediction={lesson.prediction}
                  example={lesson.example}
                />
              ) : null}

              {lesson.exercise ? (
                <section>
                  <h2 className="text-lg font-bold tracking-tight text-ink">Latihan</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                    {lesson.exercise.instructions}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Hasil yang diharapkan: {lesson.exercise.expectedOutput}
                  </p>
                </section>
              ) : null}
            </div>

            {lesson.exercise ? (
              <div className="min-w-0 lg:sticky lg:top-6">
                <h2 className="text-lg font-bold tracking-tight text-ink">
                  Coba sendiri
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Ubah kodenya, tekan Jalankan, lihat hasilnya langsung.
                </p>
                <div className="mt-3">
                  <CodeRunner
                    exercise={lesson.exercise}
                    lessonKey={lessonKey}
                    onExerciseDone={setExerciseDone}
                    onRunResult={(passed) => {
                      if (passed) {
                        recordExercisePassNow(lessonKey);
                      } else {
                        recordExerciseFailNow(lessonKey);
                      }
                    }}
                    example={lesson.example}
                  />
                </div>
              </div>
            ) : null}
          </div>

          {lesson.tapExercise ? (
            <TapExercise
              exercise={lesson.tapExercise}
              lessonKey={lessonKey}
              onTapDone={setTapDone}
            />
          ) : null}

          {lesson.quiz ? (
            <KnowledgeCheck
              key={lessonKey}
              quiz={lesson.quiz}
              pathId={path.id}
              lessonId={lesson.id}
              onQuizDone={(score, total) => setQuizScore({ score, total })}
              onQuestionChecked={(qi, correct) => {
                if (!correct) {
                  recordQuizWrongNow(lessonKey, qi);
                  recordQuizPatternNow(lessonKey, path.id);
                }
              }}
            />
          ) : null}

          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-semibold text-ink">Selesaikan pelajaran ini</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
              {lesson.exercise ? (
                <li className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      exerciseDone
                        ? "bg-accent-soft text-accent-ink"
                        : "bg-surface-soft text-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {exerciseDone ? "✓" : "·"}
                  </span>
                  Latihan: {exerciseDone ? "semua cek lolos" : "belum selesai"}
                </li>
              ) : null}
              {lesson.tapExercise ? (
                <li className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      tapDone
                        ? "bg-accent-soft text-accent-ink"
                        : "bg-surface-soft text-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {tapDone ? "✓" : "·"}
                  </span>
                  Latihan tap: {tapDone ? "selesai" : "belum selesai"}
                </li>
              ) : null}
              {lesson.quiz ? (
                <li className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      quizScore
                        ? "bg-accent-soft text-accent-ink"
                        : "bg-surface-soft text-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {quizScore ? "✓" : "·"}
                  </span>
                  Kuis:{" "}
                  {quizScore
                    ? `${quizScore.score} dari ${quizScore.total} benar`
                    : "belum dijawab"}
                </li>
              ) : null}
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {isGuest
                ? `Menandai selesai memberi ${XP_PER_LESSON} XP, tapi progres tamu hanya tersimpan di perangkat ini. Daftar gratis supaya progresmu tersimpan di akun.`
                : `Menandai selesai memberi ${XP_PER_LESSON} XP dan mencatat progresmu ke akun, jadi tetap tersimpan saat ganti perangkat.`}
            </p>
            <button
              type="button"
              onClick={() => toggleLesson(path.id, lesson.id)}
              className={`mt-4 min-h-11 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                done
                  ? "border border-line bg-surface text-ink hover:border-line-strong"
                  : "bg-accent text-white hover:bg-accent-strong"
              }`}
            >
              {done ? "Batalkan tanda selesai" : "Tandai selesai"}
            </button>
          </Card>

          {isGuest ? (
            <Card className="border-accent/40 bg-accent-soft/40 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-ink">
                Simpan progresmu, gratis
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Kamu belajar sebagai tamu, progres dan XP hanya tersimpan di
                perangkat ini. Daftar gratis supaya progresmu pindah ke akun
                dan tetap ada saat ganti perangkat, lalu lanjut ke pelajaran
                berikutnya.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                >
                  Daftar gratis
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  Sudah punya akun? Masuk
                </Link>
              </div>
            </Card>
          ) : null}
        </>
      ) : (
        <Card className="border-dashed p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Materi lengkap</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Materi lengkap pelajaran ini sedang ditulis dan hadir bertahap.
            Untuk sekarang kamu bisa menandai pelajaran ini selesai setelah
            membaca tujuannya, atau kembali nanti saat materi lengkap sudah
            tersedia.
          </p>
          <button
            type="button"
            onClick={() => toggleLesson(path.id, lesson.id)}
            className={`mt-4 min-h-11 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              done
                ? "border border-line bg-surface text-ink hover:border-line-strong"
                : "bg-accent text-white hover:bg-accent-strong"
            }`}
          >
            {done ? "Batalkan tanda selesai" : "Tandai selesai"}
          </button>
        </Card>
      )}

      <nav className="grid gap-3 sm:grid-cols-2" aria-label="Navigasi pelajaran">
        {prev ? (
          <Link
            href={`/learn/${prev.path.id}/${prev.lesson.id}`}
            className="rounded-card border border-line bg-surface p-4 transition-shadow hover:shadow-lift"
          >
            <span className="block text-xs font-medium text-muted">Sebelumnya</span>
            <span className="mt-1 block text-sm font-semibold text-ink">
              {prev.lesson.title}
            </span>
            <span className="mt-0.5 block text-xs text-muted">
              Jalur {prev.path.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${next.path.id}/${next.lesson.id}`}
            className="rounded-card border border-line bg-surface p-4 text-right transition-shadow hover:shadow-lift"
          >
            <span className="block text-xs font-medium text-muted">Berikutnya</span>
            <span className="mt-1 block text-sm font-semibold text-ink">
              {next.lesson.title}
            </span>
            <span className="mt-0.5 block text-xs text-muted">
              Jalur {next.path.title}
            </span>
          </Link>
        ) : (
          <span className="rounded-card border border-dashed border-line-strong p-4 text-right">
            <span className="block text-xs font-medium text-muted">Akhir kurikulum</span>
            <span className="mt-1 block text-sm font-semibold text-ink">
              Kamu sampai di pelajaran terakhir
            </span>
          </span>
        )}
      </nav>
    </div>
  );
}
