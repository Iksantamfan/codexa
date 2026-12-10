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
import { PATHS, PROJECTS, getLesson, totalLessons } from "@/lib/curriculum";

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

function thumbLabel(pathId: string): string {
  if (pathId === "css") return "CSS";
  if (pathId === "javascript") return "JS";
  return "</>";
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

function RobotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className ?? "h-5 w-5"} aria-hidden="true">
      <rect x="5" y="8" width="14" height="11" rx="2.5" />
      <path strokeLinecap="round" d="M12 8V4.5M8.5 4.5h7" />
      <circle cx="9.2" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="13" r="1" fill="currentColor" stroke="none" />
      <path strokeLinecap="round" d="M9.5 16.5h5" />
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

function CodeWindowVisual() {
  return (
    <div className="relative w-full shrink-0 md:w-60" aria-hidden="true">
      <div className="rotate-2 rounded-2xl bg-[#211d33] p-3 shadow-lift">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 font-mono text-xs font-bold text-white/80">{"</>"}</span>
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-2 w-4/5 rounded bg-white/25" />
          <div className="h-2 w-3/5 rounded bg-white/15" />
          <div className="h-2 w-2/3 rounded bg-[#7c3aed]/70" />
          <div className="h-2 w-1/2 rounded bg-white/15" />
        </div>
      </div>
      <span className="absolute -right-2 top-3 -rotate-6 rounded-md bg-chip-html px-2 py-1 text-[11px] font-bold text-white shadow-card">
        HTML
      </span>
      <span className="absolute -right-1 top-1/2 rotate-3 rounded-md bg-chip-css px-2 py-1 text-[11px] font-bold text-white shadow-card">
        CSS
      </span>
      <span className="absolute -right-2 bottom-3 -rotate-3 rounded-md bg-chip-js px-2 py-1 text-[11px] font-bold text-white shadow-card">
        JS
      </span>
    </div>
  );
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
  const pathPct = pathPercent(progress, currentPath.id);
  const pathDone = pathCompletedCount(progress, currentPath.id);
  const weeks = now ? last5WeeksActivity(progress.activity, now) : [0, 0, 0, 0, 0];
  const lessonIndex = nextDetail
    ? currentPath.lessons.findIndex((l) => l.id === nextDetail.lesson.id) + 1
    : 0;
  const firstProject = PROJECTS[0];

  const chartPoints = weeks
    .map((c, i) => `${10 + i * 45},${70 - (c / 7) * 56}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      <header className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 right-0 hidden h-44 w-72 lg:block"
        >
          <div className="absolute right-8 top-2 h-32 w-32 rotate-12 rounded-[2rem] bg-accent/15 blur-[1px]" />
          <div className="absolute right-0 top-10 h-24 w-24 -rotate-6 rounded-[1.5rem] bg-white/60 shadow-card" />
          <div className="absolute right-24 top-16 h-14 w-14 rotate-45 rounded-2xl bg-accent-soft" />
        </div>
        <p className="text-sm text-muted">{now ? todayLabel(now) : " "}</p>
        <h1 className="relative mt-1 max-w-xl text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
          Selamat datang kembali, {userName}
        </h1>
        <p className="relative mt-2 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {loaded && nextDetail
            ? "Lanjutkan dari tempat terakhir kamu berhenti. Satu pelajaran hari ini sudah cukup untuk maju."
            : loaded
              ? "Semua pelajaran di jalur ini sudah selesai. Kerja bagus, lanjutkan ke proyek terpandu."
              : "Memuat progres belajar kamu..."}
        </p>
      </header>

      {!SUPABASE_CONFIGURED ? (
        <div className="glass rounded-card px-5 py-4">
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

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  Jalur Belajar Kamu
                </p>
                <h2 className="mt-2 text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
                  {currentPath.title}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  HTML • CSS • JavaScript
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{pathPct}% selesai</span>
                    <span className="text-muted">
                      {pathDone} / {currentPath.lessons.length} pelajaran
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar percent={pathPct} />
                  </div>
                </div>
                <div className="mt-5">
                  {nextDetail ? (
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
              <CodeWindowVisual />
            </div>
          </Card>

          <section>
            <SectionTitle
              title="Lanjutkan Belajar"
              action={
                <Link href="/learn" className="text-sm font-medium text-accent hover:text-accent-strong">
                  Lihat semua →
                </Link>
              }
            />
            {nextDetail ? (
              <Card className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#211d33] shadow-card sm:h-28 sm:w-28">
                    <span className="font-mono text-2xl font-bold text-white">
                      {thumbLabel(nextDetail.path.id)}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-white/60">
                      {nextDetail.path.id}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <Badge tone="accent">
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

          <section>
            <SectionTitle
              title="Progres Kamu"
              action={
                <Link href="/progress" className="text-sm font-medium text-accent hover:text-accent-strong">
                  Lihat detail →
                </Link>
              }
            />
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex shrink-0 items-center gap-5">
                  <ProgressRing percent={percent} size={120} stroke={10} />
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
                </div>
                <ul className="flex-1 space-y-2.5">
                  {PATHS.map((path) => {
                    const pct = pathPercent(progress, path.id);
                    return (
                      <li key={path.id} className="flex items-center gap-3 text-sm">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span className="flex-1 font-medium text-ink">{path.title}</span>
                        <span className="font-semibold text-ink">{pct}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="mt-6 border-t border-white/60 pt-5">
                <p className="text-xs font-medium text-muted">
                  Hari aktif per minggu (5 minggu terakhir)
                </p>
                <svg viewBox="0 0 200 80" className="mt-2 w-full" role="img" aria-label="Grafik hari aktif 5 minggu terakhir">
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
                <div className="flex justify-between text-[11px] text-muted">
                  <span>M5</span>
                  <span>M4</span>
                  <span>M3</span>
                  <span>M2</span>
                  <span>M1</span>
                </div>
              </div>
            </Card>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  <FlameIcon className="h-4 w-4 text-chip-html" />
                  Streak Kamu
                </p>
                <p className="mt-2 text-4xl font-extrabold tracking-tight text-ink">
                  {streak} hari
                </p>
                <p className="mt-1 text-sm text-muted">
                  Terus pertahankan konsistensinya!
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                <MedalIcon className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-1.5">
              {days.map((d) => (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span
                    className={`w-full rounded-md ${
                      activitySet.has(d.key) ? "h-10 bg-accent" : "h-3.5 bg-surface-soft"
                    }`}
                    title={activitySet.has(d.key) ? "Belajar" : "Belum ada aktivitas"}
                  />
                  <span className="text-[11px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          <section>
            <SectionTitle title="Akses Cepat" />
            <div className="grid grid-cols-4 gap-3 lg:grid-cols-2">
              <Link href="/workspace" className="glass rounded-card flex flex-col gap-2 p-3.5 transition-shadow hover:shadow-lift lg:p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                  <CodeIcon />
                </span>
                <span className="text-xs font-semibold leading-tight text-ink sm:text-sm">
                  Workspace
                </span>
              </Link>
              <Link href="/challenges" className="glass rounded-card flex flex-col gap-2 p-3.5 transition-shadow hover:shadow-lift lg:p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                  <TrophyIcon />
                </span>
                <span className="text-xs font-semibold leading-tight text-ink sm:text-sm">
                  Challenges
                </span>
              </Link>
              <Link href="/projects" className="glass rounded-card flex flex-col gap-2 p-3.5 transition-shadow hover:shadow-lift lg:p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                  <FolderIcon />
                </span>
                <span className="text-xs font-semibold leading-tight text-ink sm:text-sm">
                  Projects
                </span>
              </Link>
              <div className="glass rounded-card flex flex-col gap-2 p-3.5 opacity-80 lg:p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                  <RobotIcon />
                </span>
                <span className="text-xs font-semibold leading-tight text-ink sm:text-sm">
                  Tanya AI
                </span>
                <span className="text-[10px] font-medium text-muted">Segera di Fase 5</span>
              </div>
            </div>
          </section>

          {firstProject ? (
            <section>
              <SectionTitle
                title="Proyek Terbaru"
                action={
                  <Link href="/projects" className="text-sm font-medium text-accent hover:text-accent-strong">
                    Lihat semua →
                  </Link>
                }
              />
              <Link href="/projects" className="block">
                <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-lift">
                  <span
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-mono text-lg font-bold text-white"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}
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
                  <Badge tone="accent">Terpandu</Badge>
                </Card>
              </Link>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
