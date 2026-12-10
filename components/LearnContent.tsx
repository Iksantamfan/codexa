"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card, ProgressBar, SectionTitle } from "@/components/ui";
import { pathCompletedCount, pathPercent } from "@/lib/progress";
import { PATHS } from "@/lib/curriculum";

export default function LearnContent() {
  const { progress } = useProgress();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Learn
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Tiga jalur dasar web development. Pelajari berurutan dari HTML, lalu
          CSS, lalu JavaScript. Materi interaktif dengan editor dan latihan
          hadir di Fase 2.
        </p>
      </header>

      {PATHS.map((path, pathIndex) => {
        const pct = pathPercent(progress, path.id);
        const count = pathCompletedCount(progress, path.id);
        return (
          <section key={path.id}>
            <Card className="overflow-hidden">
              <div className="border-b border-line px-5 py-5 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft font-mono text-xs font-bold text-accent-ink">
                        {String(pathIndex + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-lg font-semibold text-ink">{path.title}</h2>
                      <Badge>{path.level}</Badge>
                    </div>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                      {path.description}
                    </p>
                  </div>
                  <div className="w-full max-w-[220px]">
                    <div className="flex justify-between text-xs text-muted">
                      <span>
                        {count}/{path.lessons.length} selesai
                      </span>
                      <span className="font-semibold text-ink">{pct}%</span>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar percent={pct} />
                    </div>
                  </div>
                </div>
              </div>
              <ol className="divide-y divide-line">
                {path.lessons.map((lesson, lessonIndex) => {
                  const done = progress.completed.includes(`${path.id}/${lesson.id}`);
                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/learn/${path.id}/${lesson.id}`}
                        className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-soft sm:px-6"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            done
                              ? "border-accent bg-accent text-white"
                              : "border-line-strong text-muted"
                          }`}
                        >
                          {done ? "✓" : lessonIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {lesson.title}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {lesson.description}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-muted">
                          {lesson.minutes} mnt
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </Card>
          </section>
        );
      })}

      <SectionTitle
        title="Cara kerja Fase 2"
        subtitle="Setiap pelajaran akan dibuka dalam tampilan split: penjelasan di kiri, editor kode dengan live preview di kanan, plus latihan dan cek pemahaman."
      />
    </div>
  );
}
