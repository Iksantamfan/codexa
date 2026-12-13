"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card, EmptyState, ProgressBar, SectionTitle } from "@/components/ui";
import { pathCompletedCount, pathPercent } from "@/lib/progress";
import { PATHS } from "@/lib/curriculum";
import {
  loadPlacement,
  removeSkip,
  type PlacementResult,
} from "@/lib/placement";

export default function LearnContent({ q = "" }: { q?: string }) {
  const { progress } = useProgress();
  const [mounted, setMounted] = useState(false);
  const [placement, setPlacement] = useState<PlacementResult | null>(null);

  // Muat hasil tes penempatan setelah mount, supaya HTML server dan
  // hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMounted(true);
    setPlacement(loadPlacement());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const revokeSkip = (key: string) => {
    setPlacement((prev) => (prev ? removeSkip(prev, key) : prev));
  };
  const query = q.trim().toLowerCase();

  const visiblePaths = useMemo(() => {
    const matches = (text: string) =>
      !query || text.toLowerCase().includes(query);
    return PATHS.map((path) => ({
      path,
      lessons: path.lessons.filter(
        (lesson) =>
          matches(lesson.title) ||
          matches(lesson.description) ||
          matches(path.title),
      ),
    })).filter(({ lessons }) => lessons.length > 0);
  }, [query]);
  const totalMatches = useMemo(
    () => visiblePaths.reduce((sum, { lessons }) => sum + lessons.length, 0),
    [visiblePaths],
  );

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {query ? `Hasil untuk "${q.trim()}"` : "Learn"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {query ? (
            <>
              {totalMatches} pelajaran cocok.{" "}
              <Link href="/learn" className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                Hapus pencarian
              </Link>
            </>
          ) : (
            <>
              Tiga jalur dasar web development. Pelajari berurutan dari HTML, lalu
              CSS, lalu JavaScript. Materi interaktif dengan editor dan latihan
              hadir di Fase 2.
            </>
          )}
        </p>
      </header>

      {!mounted ? (
        <div
          aria-hidden="true"
          className="h-[76px] animate-pulse rounded-2xl bg-surface-soft"
        />
      ) : !placement ? (
        <Link href="/tes-penempatan" className="block">
          <Card className="overflow-hidden transition-colors hover:bg-surface-soft">
            <div className="flex items-center gap-4 px-5 py-4 sm:px-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft font-mono text-sm font-bold text-accent-ink">
                {"?"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">
                  Tes Penempatan
                </span>
                <span className="block truncate text-xs text-muted">
                  12 soal, sekitar 5 menit. Cari tahu dari mana kamu
                  sebaiknya mulai belajar.
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-accent-ink">
                Mulai tes
              </span>
            </div>
          </Card>
        </Link>
      ) : null}

      <Link href="/kamus" className="block">
        <Card className="overflow-hidden transition-colors hover:bg-surface-soft">
          <div className="flex items-center gap-4 px-5 py-4 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft font-mono text-sm font-bold text-accent-ink">
              {"A-Z"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">
                Kamus Sintaks
              </span>
              <span className="block truncate text-xs text-muted">
                Lupa sintaks? Cari penjelasan singkat, contoh kode, dan
                preview hasilnya di sini.
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-accent-ink">
              Buka
            </span>
          </div>
        </Card>
      </Link>

      {query && totalMatches === 0 ? (
        <EmptyState
          title="Tidak ada pelajaran yang cocok"
          description={`Tidak ada judul atau deskripsi pelajaran yang mengandung "${q.trim()}". Coba kata lain, misalnya "selector" atau "fungsi".`}
        >
          <Link
            href="/learn"
            className="rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            Lihat semua jalur
          </Link>
        </EmptyState>
      ) : null}

      {visiblePaths.map(({ path, lessons }) => {
        const pathNumber = PATHS.findIndex((p) => p.id === path.id) + 1;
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
                        {String(pathNumber).padStart(2, "0")}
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
                {lessons.map((lesson) => {
                  const lessonIndex =
                    path.lessons.findIndex((l) => l.id === lesson.id) + 1;
                  const key = `${path.id}/${lesson.id}`;
                  const done = progress.completed.includes(key);
                  const skipped =
                    !done && (placement?.skipped.includes(key) ?? false);
                  return (
                    <li key={lesson.id} className="flex items-center gap-2">
                      <Link
                        href={`/learn/${path.id}/${lesson.id}`}
                        className="flex min-w-0 flex-1 items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-soft sm:px-6"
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
                      {skipped ? (
                        <span className="flex shrink-0 items-center gap-1.5 pr-5 sm:pr-6">
                          <Badge>Bisa dilewati</Badge>
                          <button
                            type="button"
                            onClick={() => revokeSkip(key)}
                            aria-label={`Batalkan penandaan lewati ${lesson.title}`}
                            className="min-h-11 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
                          >
                            Batalkan
                          </button>
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </Card>
          </section>
        );
      })}

      {!query ? (
        <SectionTitle
          title="Cara kerja Fase 2"
          subtitle="Setiap pelajaran akan dibuka dalam tampilan split: penjelasan di kiri, editor kode dengan live preview di kanan, plus latihan dan cek pemahaman."
        />
      ) : null}
    </div>
  );
}
