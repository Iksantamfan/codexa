"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card, ProgressBar, ProgressRing, SectionTitle } from "@/components/ui";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import {
  computeStreak,
  levelFromXp,
  nextLesson,
  overallPercent,
  pathCompletedCount,
  pathPercent,
  xpIntoLevel,
} from "@/lib/progress";
import { PATHS, getLesson, totalLessons } from "@/lib/curriculum";

function todayLabel(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function last7Days(ref: Date): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(ref);
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("id-ID", { weekday: "short" }),
    });
  }
  return days;
}

export default function DashboardContent({ userName }: { userName: string }) {
  const { progress, loaded } = useProgress();
  // Tanggal dihitung setelah mount agar prerender statis tidak memakai waktu build.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const next = nextLesson(progress);
  const nextDetail = next ? getLesson(next.pathId, next.lessonId) : null;
  const percent = overallPercent(progress);
  const done = progress.completed.length;
  const total = totalLessons();
  const streak = now ? computeStreak(progress.activity, now) : 0;
  const level = levelFromXp(progress.xp);
  const xpInLevel = xpIntoLevel(progress.xp);
  const activitySet = new Set(progress.activity);
  const days = now ? last7Days(now) : [];
  const currentPath = nextDetail?.path ?? PATHS[0];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm text-muted">{now ? todayLabel(now) : " "}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Selamat datang kembali, {userName}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
          {loaded && nextDetail
            ? "Lanjutkan dari tempat terakhir kamu berhenti. Satu pelajaran hari ini sudah cukup untuk maju."
            : loaded
              ? "Semua pelajaran di jalur ini sudah selesai. Kerja bagus, lanjutkan ke proyek terpandu."
              : "Memuat progres belajar kamu..."}
        </p>
      </header>

      {!SUPABASE_CONFIGURED ? (
        <div className="rounded-card border border-line bg-accent-soft px-5 py-4">
          <p className="text-sm font-semibold text-accent-ink">
            Supabase belum dikonfigurasi
          </p>
          <p className="mt-1 text-sm leading-relaxed text-accent-ink/80">
            Akun dan progres tersimpan sementara di perangkat ini. Untuk login
            dan sinkronisasi antar perangkat, atur NEXT_PUBLIC_SUPABASE_URL dan
            NEXT_PUBLIC_SUPABASE_ANON_KEY dari project Supabase Codexa.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 md:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Lanjutkan belajar
              </p>
              {nextDetail ? (
                <>
                  <h2 className="mt-2 text-lg font-semibold leading-snug text-ink">
                    {nextDetail.lesson.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {nextDetail.lesson.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Badge tone="accent">Jalur {nextDetail.path.title}</Badge>
                    <Badge>{nextDetail.lesson.minutes} menit</Badge>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="mt-2 text-lg font-semibold leading-snug text-ink">
                    Semua pelajaran selesai
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    Kamu sudah menyelesaikan {total} pelajaran di tiga jalur.
                    Coba terapkan ke proyek terpandu.
                  </p>
                </>
              )}
            </div>
            <ProgressRing percent={percent} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {nextDetail ? (
              <Link
                href={`/learn/${nextDetail.path.id}/${nextDetail.lesson.id}`}
                className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
              >
                Lanjutkan pelajaran
              </Link>
            ) : (
              <Link
                href="/projects"
                className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
              >
                Lihat proyek
              </Link>
            )}
            <Link
              href="/learn"
              className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong"
            >
              Semua jalur belajar
            </Link>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Progres keseluruhan
          </p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-ink">
            {done}
            <span className="text-lg font-medium text-muted"> / {total} pelajaran</span>
          </p>
          <div className="mt-3">
            <ProgressBar percent={percent} />
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Level</dt>
              <dd className="font-semibold text-ink">{level}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">XP</dt>
              <dd className="font-semibold text-ink">
                {progress.xp} <span className="font-normal text-muted">({xpInLevel}/100 ke level {level + 1})</span>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Streak belajar</dt>
              <dd className="font-semibold text-ink">
                {streak} hari
              </dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-xs font-medium text-muted">Aktivitas 7 hari terakhir</p>
            <div className="flex items-end justify-between gap-1.5">
              {days.map((d) => (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span
                    className={`h-8 w-full rounded-md ${
                      activitySet.has(d.key) ? "bg-accent" : "bg-surface-soft"
                    }`}
                    title={activitySet.has(d.key) ? "Belajar" : "Belum ada aktivitas"}
                  />
                  <span className="text-[11px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <section>
        <SectionTitle
          title="Jalur belajar kamu"
          subtitle="Tiga jalur dasar untuk menjadi web developer. Selesaikan berurutan, mulai dari HTML."
          action={
            <Link href="/learn" className="text-sm font-medium text-accent hover:text-accent-strong">
              Lihat kurikulum
            </Link>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {PATHS.map((path, index) => {
            const pct = pathPercent(progress, path.id);
            const count = pathCompletedCount(progress, path.id);
            return (
              <Link key={path.id} href="/learn" className="block">
                <Card className="h-full p-5 transition-shadow hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft font-mono text-sm font-bold text-accent-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Badge tone={pct === 100 ? "accent" : "neutral"}>
                      {pct === 100 ? "Selesai" : `${count}/${path.lessons.length} pelajaran`}
                    </Badge>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ink">{path.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{path.tagline}</p>
                  <div className="mt-4">
                    <ProgressBar percent={pct} />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Jalur yang sedang berjalan" subtitle={currentPath.description} />
          <ul className="divide-y divide-line">
            {currentPath.lessons.slice(0, 5).map((lesson) => {
              const doneLesson = progress.completed.includes(
                `${currentPath.id}/${lesson.id}`,
              );
              return (
                <li key={lesson.id}>
                  <Link
                    href={`/learn/${currentPath.id}/${lesson.id}`}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                        doneLesson
                          ? "border-accent bg-accent text-white"
                          : "border-line-strong text-muted"
                      }`}
                    >
                      {doneLesson ? "✓" : ""}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {lesson.title}
                      </span>
                      <span className="block text-xs text-muted">{lesson.minutes} menit</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/learn"
            className="mt-3 inline-block text-sm font-medium text-accent hover:text-accent-strong"
          >
            Lihat semua {currentPath.lessons.length} pelajaran {currentPath.title}
          </Link>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <SectionTitle title="Proyek terakhir" />
            <p className="text-sm leading-relaxed text-muted">
              Belum ada proyek yang dikerjakan. Proyek terpandu hadir di Fase 4,
              dengan langkah demi langkah dan integrasi workspace.
            </p>
            <Link
              href="/projects"
              className="mt-3 inline-block text-sm font-medium text-accent hover:text-accent-strong"
            >
              Lihat 8 proyek terpandu
            </Link>
          </Card>

          <Card className="flex flex-1 items-center justify-between gap-4 bg-accent p-5">
            <div>
              <h3 className="text-base font-semibold text-white">Workspace</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/80">
                Editor kode, live preview, dan terminal. Hadir penuh di Fase 3.
              </p>
            </div>
            <Link
              href="/workspace"
              className="shrink-0 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-surface-soft"
            >
              Buka Workspace
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
