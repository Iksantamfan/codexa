"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Card, EmptyState, ProgressBar, SectionTitle } from "@/components/ui";
import { Skeleton } from "@/components/Skeleton";
import { localDateKey } from "@/lib/date";
import { useClientDate } from "@/lib/useClientDate";
import {
  levelFromXp,
  overallPercent,
  pathCompletedCount,
  pathPercent,
  xpIntoLevel,
} from "@/lib/progress";
import { evaluateDailyGoal } from "@/lib/daily-goal";
import { PATHS, getLesson, totalLessons } from "@/lib/curriculum";

function last28Days(ref: Date): string[] {
  const days: string[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(ref);
    d.setDate(d.getDate() - i);
    days.push(localDateKey(d));
  }
  return days;
}

export default function ProgressContent() {
  const { progress, loaded } = useProgress();
  // Tanggal dihitung setelah mount agar prerender statis tidak memakai waktu build.
  const now = useClientDate();
  const percent = overallPercent(progress);
  const level = levelFromXp(progress.xp);
  const xpInLevel = xpIntoLevel(progress.xp);
  const dailyEval = useMemo(
    () => (now ? evaluateDailyGoal(progress.daily, progress.goal, now) : null),
    [now, progress.daily, progress.goal],
  );
  const streak = dailyEval?.streak ?? 0;
  const frozenSet = useMemo(
    () => new Set(dailyEval?.frozenInStreak ?? []),
    [dailyEval],
  );
  const activitySet = useMemo(() => new Set(progress.activity), [progress.activity]);
  const days = useMemo(() => (now ? last28Days(now) : []), [now]);

  const completedLessons = useMemo(
    () =>
      progress.completed
        .map((key) => {
          const [pathId, lessonId] = key.split("/");
          const found = getLesson(pathId, lessonId);
          return found ? { ...found, key } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [progress.completed],
  );

  const pathStats = useMemo(
    () =>
      PATHS.map((path) => ({
        path,
        pct: pathPercent(progress, path.id),
        count: pathCompletedCount(progress, path.id),
      })),
    [progress],
  );

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Progress
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Semua yang sudah kamu capai sejauh ini. Data dihitung dari pelajaran
          yang kamu tandai selesai.
        </p>
      </header>

      <Card className="p-5">
        {loaded ? (
        <div className="flex flex-col gap-5 sm:flex-row sm:divide-x sm:divide-line">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted">Level</p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-ink">{level}</p>
            <p className="mt-1 text-sm text-muted">{xpInLevel}/100 XP ke level {level + 1}</p>
            <div className="mt-3">
              <ProgressBar percent={xpInLevel} />
            </div>
          </div>
          <div className="flex-1 sm:pl-5">
            <p className="text-sm font-medium text-muted">Total XP</p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-ink">{progress.xp}</p>
            <p className="mt-1 text-sm text-muted">10 XP per pelajaran selesai</p>
          </div>
          <div className="flex-1 sm:pl-5">
            <p className="text-sm font-medium text-muted">Streak</p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
              {streak} <span className="text-lg font-medium text-muted">hari</span>
            </p>
            <p className="mt-1 text-sm text-muted">
              {streak === 0
                ? "Selesaikan satu pelajaran hari ini untuk memulai streak."
                : "Pertahankan dengan belajar setiap hari."}
            </p>
            {dailyEval ? (
              <p className="mt-1 text-sm text-muted">
                Target harian: {dailyEval.todayCount}/{dailyEval.todayGoal} pelajaran
                {" • "}Freeze: {dailyEval.freezes}
              </p>
            ) : null}
          </div>
        </div>
        ) : (
          <div className="flex flex-col gap-5 sm:flex-row sm:divide-x sm:divide-line">
            {[0, 1, 2].map((i) => (
              <div key={i} className={i === 0 ? "flex-1" : "flex-1 sm:pl-5"}>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="mt-2 h-9 w-20" />
                <Skeleton className="mt-2 h-4 w-44 max-w-full" />
                {i === 0 ? (
                  <Skeleton className="mt-3 h-2 w-full rounded-full" />
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Card>

      <section>
        <SectionTitle
          title="Progres per jalur"
          subtitle={`${progress.completed.length} dari ${totalLessons()} pelajaran selesai (${percent}%).`}
        />
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line">
            {loaded ? (
              pathStats.map(({ path, pct, count }) => {
              return (
                <li key={path.id} className="flex items-center gap-4 px-5 py-4">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{path.title}</span>
                    <span className="block text-xs text-muted">
                      {count}/{path.lessons.length} pelajaran selesai
                    </span>
                  </span>
                  <span className="w-32 shrink-0 sm:w-48">
                    <ProgressBar percent={pct} />
                  </span>
                  <span className="w-10 shrink-0 text-right text-sm font-semibold text-ink">{pct}%</span>
                </li>
              );
              })
            ) : (
              [0, 1, 2].map((i) => (
                <li key={i} className="flex items-center gap-4 px-5 py-4">
                  <span className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-1.5 h-3 w-28" />
                  </span>
                  <Skeleton className="h-2 w-32 shrink-0 rounded-full sm:w-48" />
                  <Skeleton className="h-4 w-10 shrink-0" />
                </li>
              ))
            )}
          </ul>
        </Card>
      </section>

      <section>
        <SectionTitle title="Aktivitas 28 hari terakhir" />
        <Card className="p-5">
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
            {days.map((day) => (
              <span
                key={day}
                role="img"
                aria-label={
                  activitySet.has(day)
                    ? `${day}: belajar`
                    : frozenSet.has(day)
                      ? `${day}: ditutup freeze`
                      : `${day}: tidak ada aktivitas`
                }
                className={`aspect-square w-full rounded-md ${
                  activitySet.has(day)
                    ? "bg-accent"
                    : frozenSet.has(day)
                      ? "bg-accent/40"
                      : "bg-surface-soft"
                }`}
              />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            Kotak ungu berarti ada aktivitas belajar pada tanggal tersebut.
            Kotak ungu muda berarti hari itu ditutup freeze.
          </p>
        </Card>
      </section>

      <section>
        <SectionTitle title="Pelajaran yang sudah selesai" />
        {!loaded ? (
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3">
                  <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
                  <span className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-48 max-w-full" />
                    <Skeleton className="mt-1.5 h-3 w-24" />
                  </span>
                  <Skeleton className="h-3 w-12 shrink-0" />
                </li>
              ))}
            </ul>
          </Card>
        ) : completedLessons.length === 0 ? (
          <EmptyState
            title="Belum ada pelajaran selesai"
            description="Tandai pelajaran selesai dari halaman pelajaran untuk melihatnya di sini. Mulai dari pelajaran pertama HTML."
          >
            <Link
              href="/learn"
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
            >
              Mulai belajar
            </Link>
          </EmptyState>
        ) : (
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line">
              {completedLessons.map(({ path, lesson, key }) => (
                <li key={key}>
                  <Link
                    href={`/learn/${path.id}/${lesson.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-soft"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white">
                      ✓
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {lesson.title}
                      </span>
                      <span className="block text-xs text-muted">Jalur {path.title}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">+10 XP</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <SectionTitle
          title="Achievements"
          subtitle="Badge dan pencapaian hadir di Fase 5 bersama sistem XP lengkap dan analitik belajar."
        />
        <EmptyState
          title="Belum ada badge"
          description="Selesaikan pelajaran untuk membuka badge pertama. Badge pertama didapat setelah menyelesaikan satu jalur penuh."
        />
      </section>
    </div>
  );
}
