"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card, ProgressBar, ProgressRing, SectionTitle } from "@/components/ui";
import { Skeleton } from "@/components/Skeleton";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/client";
import {
  levelFromXp,
  nextLesson,
  overallPercent,
  pathCompletedCount,
  pathPercent,
  xpIntoLevel,
} from "@/lib/progress";
import { evaluateDailyGoal, MAX_DAILY_GOAL, MIN_DAILY_GOAL } from "@/lib/daily-goal";
import MiniJamCard from "@/components/MiniJamCard";
import PlacementCard from "@/components/PlacementCard";
import ReviewCard from "@/components/ReviewCard";
import ErrorPatternCard from "@/components/ErrorPatternCard";
import { PATHS, PROJECTS, getLesson, totalLessons, type Path } from "@/lib/curriculum";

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

function last5WeeksActivity(activity: string[], ref: Date): number[] {
  const set = new Set(activity);
  const counts = [0, 0, 0, 0, 0];
  for (let w = 0; w < 5; w++) {
    for (let d = 0; d < 7; d++) {
      const day = new Date(ref);
      day.setDate(day.getDate() - (w * 7 + d));
      if (set.has(day.toISOString().slice(0, 10))) {
        counts[4 - w] += 1;
      }
    }
  }
  return counts;
}

function pathColor(pathId: string): string {
  if (pathId === "html") return "#f97316";
  if (pathId === "css") return "#3b82f6";
  return "#eab308";
}

function thumbLabel(pathId: string): string {
  if (pathId === "css") return "CSS";
  if (pathId === "javascript") return "JS";
  return "</>";
}

function SnowflakeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path d="M12 2v20M4 6l16 12M20 6 4 18M12 2 9.5 4.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5" />
    </svg>
  );
}

function FlameIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path d="M12 2.5c.8 3.2-1.6 5.2-3.2 7.2C7.2 11.7 6 13.4 6 15.5A6 6 0 0 0 18 15.5c0-1.9-.9-3.3-2-4.6-.4 1.2-1.1 2-2.2 2.4.5-2.9-.3-6.9-1.8-10.8Z" />
    </svg>
  );
}

function MedalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className ?? "h-5 w-5"} aria-hidden="true">
      <circle cx="12" cy="9" r="5.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.5 13.5-2 7 5.5-3 5.5 3-2-7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 6.8.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 5H4.5a3.5 3.5 0 0 0 3.6 3.5M16 5h3.5a3.5 3.5 0 0 1-3.6 3.5M12 13v3M8.5 20h7M10 16h4l.7 4H9.3l.7-4Z" />
    </svg>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1Z" />
      <path strokeLinecap="round" d="M8.5 10h7M8.5 13.5h4.5" />
    </svg>
  );
}

function CodeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14" />
    </svg>
  );
}

function FolderIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20.5V5.5M20 18v3H6.5" />
      <path strokeLinecap="round" d="M9 8h6M9 11.5h6" />
    </svg>
  );
}

function StarterCodeWindow({ path }: { path: Path }) {
  return (
    <div
      className="sheen-dark w-full shrink-0 rounded-2xl bg-[#211d33] md:w-72"
      aria-label={`Contoh awal ${path.title}`}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: pathColor(path.id) }}
          aria-hidden="true"
        />
        <span className="font-mono text-xs text-white/70">{path.file}</span>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-white/85">
        {path.starter.map((line, i) => (
          <code key={i} className="block whitespace-pre">
            {line || " "}
          </code>
        ))}
      </pre>
    </div>
  );
}

export default function DashboardContent({ userName }: { userName: string }) {
  const { progress, loaded, setDailyGoal } = useProgress();
  // Tanggal dihitung setelah mount agar prerender statis tidak memakai waktu build.
  const [now, setNow] = useState<Date | null>(null);
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setNow(new Date());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const next = nextLesson(progress);
  const nextDetail = next ? getLesson(next.pathId, next.lessonId) : null;
  const percent = overallPercent(progress);
  const done = progress.completed.length;
  const total = totalLessons();
  const dailyEval = now ? evaluateDailyGoal(progress.daily, progress.goal, now) : null;
  const streak = dailyEval?.streak ?? 0;
  const frozenSet = new Set(dailyEval?.frozenInStreak ?? []);
  const todayPercent = dailyEval
    ? Math.min(100, Math.round((dailyEval.todayCount / dailyEval.todayGoal) * 100))
    : 0;
  const level = levelFromXp(progress.xp);
  const xpInLevel = xpIntoLevel(progress.xp);
  const activitySet = new Set(progress.activity);
  const days = now ? last7Days(now) : [];
  const currentPath = nextDetail?.path ?? PATHS[0];
  const pathPct = pathPercent(progress, currentPath.id);
  const pathDone = pathCompletedCount(progress, currentPath.id);
  const weeks = now ? last5WeeksActivity(progress.activity, now) : [0, 0, 0, 0, 0];
  const lessonIndex = nextDetail
    ? currentPath.lessons.findIndex((l) => l.id === nextDetail.lesson.id) + 1
    : 0;
  const firstProject = PROJECTS[0];
  const lastActive =
    progress.activity.length > 0
      ? [...progress.activity].sort().pop() ?? null
      : null;
  const lastActiveLabel = lastActive
    ? new Date(`${lastActive}T00:00:00`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      })
    : null;

  const chartPoints = weeks
    .map((c, i) => `${10 + i * 45},${70 - (c / 7) * 56}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm text-muted">{now ? todayLabel(now) : " "}</p>
        <h1 className="mt-1 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
          Selamat datang kembali, {userName}
        </h1>
        {loaded ? (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {nextDetail
              ? `Berikutnya: ${nextDetail.lesson.title}, ${nextDetail.lesson.minutes} menit.`
              : "Semua pelajaran di jalur ini sudah selesai. Kerja bagus, lanjutkan ke proyek terpandu."}
          </p>
        ) : (
          <Skeleton className="mt-2 h-5 w-80 max-w-full" />
        )}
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

      {/* Hero: satu titik fokus, pelajaran berikutnya */}
      <Card className="sheen-strong p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-label">Jalur belajar kamu</p>
            <h2 className="mt-2 text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
              {currentPath.title}
            </h2>
            <p className="mt-1 text-sm text-muted">
              HTML • CSS • JavaScript
            </p>
            <div className="mt-4">
              {loaded ? (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{pathPct}% selesai</span>
                    <span className="text-muted">
                      {pathDone} / {currentPath.lessons.length} pelajaran
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar percent={pathPct} />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="mt-2 h-2 w-full rounded-full" />
                </>
              )}
            </div>
            <div className="mt-5">
              {!loaded ? (
                <Skeleton className="h-10 w-44 rounded-[10px]" />
              ) : nextDetail ? (
                <Link
                  href={`/learn/${nextDetail.path.id}/${nextDetail.lesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                >
                  <span aria-hidden="true">▶</span>
                  Lanjutkan Belajar
                </Link>
              ) : (
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
                >
                  Lihat Proyek Terpandu
                </Link>
              )}
            </div>
          </div>
          <StarterCodeWindow path={currentPath} />
        </div>
      </Card>

      {/* Tiga jalur sebagai satu perjalanan, bukan tiga kartu kembar */}
      <section>
        <SectionTitle
          title="Jalur belajar"
          subtitle="Mulai dari HTML, lanjut CSS, lalu JavaScript."
        />
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line">
            {loaded ? (
              PATHS.map((path, i) => {
              const pct = pathPercent(progress, path.id);
              const count = pathCompletedCount(progress, path.id);
              const isCurrent = path.id === currentPath.id;
              const isDone = pct === 100;
              return (
                <li key={path.id}>
                  <Link
                    href="/learn"
                    className={`flex items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-soft sm:gap-4 ${
                      isCurrent ? "bg-accent-soft/40" : ""
                    }`}
                  >
                    <span className="font-mono text-sm font-bold text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: pathColor(path.id) }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">
                        {path.title}
                        {isCurrent ? (
                          <span className="ml-2 text-xs font-medium text-muted">
                            Sedang berjalan
                          </span>
                        ) : null}
                        {isDone && !isCurrent ? (
                          <span className="ml-2 text-xs font-medium text-muted">
                            Selesai
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {path.tagline}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-semibold text-ink">{pct}%</span>
                      <span className="block text-xs text-muted">
                        {count}/{path.lessons.length} pelajaran
                      </span>
                    </span>
                  </Link>
                </li>
              );
              })
            ) : (
              [0, 1, 2].map((i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-4 sm:gap-4">
                  <Skeleton className="h-4 w-6 shrink-0" />
                  <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-full" />
                  <span className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-40 max-w-full" />
                    <Skeleton className="mt-1.5 h-3 w-56 max-w-full" />
                  </span>
                  <span className="shrink-0">
                    <Skeleton className="h-4 w-10" />
                    <Skeleton className="mt-1 h-3 w-16" />
                  </span>
                </li>
              ))
            )}
          </ul>
        </Card>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          {/* Lanjutkan belajar: kartu pelajaran berikutnya */}
          <section>
            <SectionTitle
              title="Lanjutkan belajar"
              action={
                <Link href="/learn" className="text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                  Lihat semua
                </Link>
              }
            />
            {nextDetail ? (
              <Card className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="sheen-dark flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#211d33] sm:h-28 sm:w-28">
                    <span className="font-mono text-2xl font-bold text-white">
                      {thumbLabel(nextDetail.path.id)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <Badge>
                      Pelajaran {lessonIndex} • {nextDetail.path.title}
                    </Badge>
                    <h3 className="mt-2 text-lg font-bold leading-snug text-ink">
                      {nextDetail.lesson.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {nextDetail.lesson.description}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <span aria-hidden="true">◷</span>
                      {nextDetail.lesson.minutes} menit baca • Latihan termasuk
                    </p>
                  </div>
                  <Link
                    href={`/learn/${nextDetail.path.id}/${nextDetail.lesson.id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <span aria-hidden="true">▶</span>
                    Lanjutkan Pelajaran
                  </Link>
                </div>
              </Card>
            ) : (
              <Card className="p-5">
                <h3 className="text-lg font-bold text-ink">Semua pelajaran selesai</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Kamu sudah menyelesaikan {total} pelajaran di tiga jalur.
                  Coba terapkan ke proyek terpandu.
                </p>
                <Link
                  href="/projects"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Lihat Proyek Terpandu
                </Link>
              </Card>
            )}
          </section>

          {/* Progres: grafik menjawab satu pertanyaan */}
          <section>
            <SectionTitle
              title="Seberapa konsisten kamu?"
              subtitle="Hari aktif per minggu, 5 minggu terakhir, dihitung dari aktivitasmu."
              action={
                <Link href="/progress" className="text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                  Lihat detail
                </Link>
              }
            />
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex shrink-0 items-center gap-5">
                  {loaded ? (
                    <ProgressRing percent={percent} size={120} stroke={10} />
                  ) : (
                    <Skeleton className="h-[120px] w-[120px] shrink-0 rounded-full" />
                  )}
                  {loaded ? (
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Level {level} • {progress.xp} XP
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {xpInLevel}/100 XP ke level {level + 1}
                      </p>
                      <p className="mt-2 text-sm text-muted">
                        {done} / {total} pelajaran selesai
                      </p>
                    </div>
                  ) : (
                    <div>
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="mt-2 h-3 w-24" />
                      <Skeleton className="mt-2.5 h-4 w-28" />
                    </div>
                  )}
                </div>
                <ul className="flex-1 space-y-2.5">
                  {loaded ? (
                    PATHS.map((path) => {
                    const pct = pathPercent(progress, path.id);
                    return (
                      <li key={path.id} className="flex items-center gap-3 text-sm">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: pathColor(path.id) }}
                          aria-hidden="true"
                        />
                        <span className="flex-1 font-medium text-ink">{path.title}</span>
                        <span className="font-semibold text-ink">{pct}%</span>
                      </li>
                    );
                    })
                  ) : (
                    [0, 1, 2].map((i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <Skeleton className="h-2.5 w-2.5 shrink-0 rounded-full" />
                        <Skeleton className="h-4 w-28 flex-1" />
                        <Skeleton className="h-4 w-10" />
                      </li>
                    ))
                  )}
                </ul>
              </div>
              <div className="mt-6 border-t border-line pt-5">
                {loaded ? (
                <svg viewBox="0 0 200 80" className="w-full" role="img" aria-label="Grafik hari aktif 5 minggu terakhir">
                  <line x1="10" y1="24" x2="190" y2="24" stroke="var(--color-line)" strokeWidth="1" />
                  <line x1="10" y1="47" x2="190" y2="47" stroke="var(--color-line)" strokeWidth="1" />
                  <line x1="10" y1="70" x2="190" y2="70" stroke="var(--color-line)" strokeWidth="1" />
                  <polyline
                    points={chartPoints}
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {weeks.map((c, i) => (
                    <circle
                      key={i}
                      cx={10 + i * 45}
                      cy={70 - (c / 7) * 56}
                      r="3.5"
                      fill="var(--color-accent)"
                      stroke="#fff"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
                ) : (
                  <Skeleton className="h-20 w-full" />
                )}
                <div className="flex justify-between text-[11px] text-muted">
                  <span>5 minggu lalu</span>
                  <span>Minggu ini</span>
                </div>
              </div>
            </Card>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-muted">
                  <FlameIcon className="h-4 w-4 text-chip-html" />
                  Streak kamu
                </p>
                {loaded ? (
                  <p className="mt-2 text-4xl font-extrabold tracking-tight text-ink">
                    {streak} hari
                  </p>
                ) : (
                  <Skeleton className="mt-2 h-9 w-28" />
                )}
                {loaded ? (
                  <p className="mt-1 text-sm text-muted">
                    {streak === 0
                      ? "Selesaikan satu pelajaran hari ini untuk mulai."
                      : lastActiveLabel
                        ? `Terakhir aktif ${lastActiveLabel}.`
                        : "Terus pertahankan konsistensinya!"}
                  </p>
                ) : (
                  <Skeleton className="mt-2 h-4 w-56 max-w-full" />
                )}
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                <MedalIcon className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-1.5">
              {loaded ? (
                days.map((d) => (
                  <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <span
                      className={`w-full rounded-md ${
                        activitySet.has(d.key)
                          ? "h-10 bg-accent"
                          : frozenSet.has(d.key)
                            ? "h-10 bg-accent/40"
                            : "h-3.5 bg-surface-soft"
                      }`}
                      title={
                        activitySet.has(d.key)
                          ? "Belajar"
                          : frozenSet.has(d.key)
                            ? "Ditutup freeze"
                            : "Belum ada aktivitas"
                      }
                    />
                    <span className="text-[11px] text-muted">{d.label}</span>
                  </div>
                ))
              ) : (
                [0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-3 w-6" />
                  </div>
                ))
              )}
            </div>

            {/* Target harian + freeze */}
            {loaded && dailyEval ? (
              <div className="mt-5 border-t border-line pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">Target hari ini</span>
                  <span className="text-muted">
                    {dailyEval.todayCount}/{dailyEval.todayGoal} pelajaran
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar percent={todayPercent} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {dailyEval.todayMet
                    ? "Target hari ini tercapai, kerja bagus."
                    : dailyEval.todayCount === 0
                      ? `Selesaikan ${dailyEval.todayGoal} pelajaran hari ini untuk mencapai target.`
                      : `Kurang ${dailyEval.todayGoal - dailyEval.todayCount} pelajaran lagi untuk mencapai target hari ini.`}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted">Target harian:</span>
                  {[MIN_DAILY_GOAL, 2, MAX_DAILY_GOAL].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setDailyGoal(n)}
                      aria-pressed={dailyEval.todayGoal === n}
                      className={`min-h-10 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                        dailyEval.todayGoal === n
                          ? "bg-accent text-white"
                          : "border border-line bg-surface text-ink hover:border-line-strong"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="text-xs text-muted">pelajaran per hari</span>
                </div>
                <div className="mt-4 flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                    <SnowflakeIcon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">
                      Freeze: {dailyEval.freezes}
                    </span>
                    <span className="block text-xs leading-relaxed text-muted">
                      1 freeze tiap 7 hari streak, maksimal 2. Otomatis
                      terpakai saat satu hari terlewat.
                    </span>
                  </span>
                </div>
                {dailyEval.savedYesterday ? (
                  <p className="mt-3 rounded-lg bg-accent-soft px-3.5 py-2.5 text-sm text-accent-ink">
                    Kemarin kamu tidak belajar, tapi freeze menyelamatkan
                    streak kamu.
                  </p>
                ) : dailyEval.savedByFreeze ? (
                  <p className="mt-3 text-sm text-muted">
                    Streak ini memakai {dailyEval.frozenInStreak.length} hari
                    yang ditutup freeze.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-5 border-t border-line pt-5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2 h-2 w-full rounded-full" />
                <Skeleton className="mt-2 h-4 w-56 max-w-full" />
              </div>
            )}
          </Card>

          <MiniJamCard variant="compact" />

          <ReviewCard />

          <ErrorPatternCard />

          <PlacementCard />

          <section>
            <SectionTitle title="Akses cepat" />
            <Card className="overflow-hidden">
              <ul className="divide-y divide-line">
                <li>
                  <Link href="/workspace" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                      <CodeIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">Workspace</span>
                      <span className="block truncate text-xs text-muted">
                        Editor dan terminal, hadir penuh di Fase 3
                      </span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/challenges" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                      <TrophyIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">Challenges</span>
                      <span className="block truncate text-xs text-muted">
                        Tantangan coding, hadir di Fase 4
                      </span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/projects" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                      <FolderIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">Projects</span>
                      <span className="block truncate text-xs text-muted">
                        {PROJECTS.length} proyek terpandu
                      </span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/kamus" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                      <BookIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">Kamus Sintaks</span>
                      <span className="block truncate text-xs text-muted">
                        51 sintaks HTML, CSS, dan JavaScript
                      </span>
                    </span>
                  </Link>
                </li>
                <li>
                  <div className="flex items-center gap-3 px-5 py-3.5 opacity-80">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
                      <ChatIcon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">Tanya AI</span>
                      <span className="block truncate text-xs text-muted">
                        Segera di Fase 5
                      </span>
                    </span>
                  </div>
                </li>
              </ul>
            </Card>
          </section>

          {firstProject ? (
            <section>
              <SectionTitle
                title="Proyek terbaru"
                action={
                  <Link href="/projects" className="text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                    Lihat semua
                  </Link>
                }
              />
              <Link href="/projects" className="block">
                <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-lift">
                  <span
                    className="sheen-dark flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#211d33] font-mono text-lg font-bold text-white"
                    aria-hidden="true"
                  >
                    {"</>"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {firstProject.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {firstProject.milestones} langkah • {firstProject.minutes} menit
                    </span>
                  </span>
                </Card>
              </Link>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
