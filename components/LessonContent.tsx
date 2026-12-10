"use client";

import Link from "next/link";
import { useProgress } from "@/components/ProgressProvider";
import { Badge, Card } from "@/components/ui";
import {
  nextLessonAfter,
  prevLessonBefore,
  type Lesson,
  type Path,
} from "@/lib/curriculum";

export default function LessonContent({
  path,
  lesson,
}: {
  path: Path;
  lesson: Lesson;
}) {
  const { isDone, toggleLesson } = useProgress();
  const done = isDone(path.id, lesson.id);
  const next = nextLessonAfter(path.id, lesson.id);
  const prev = prevLessonBefore(path.id, lesson.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/learn"
          className="text-sm font-medium text-accent hover:text-accent-strong"
        >
          ← Semua jalur belajar
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone="accent">Jalur {path.title}</Badge>
          <Badge>{lesson.minutes} menit</Badge>
          {done ? <Badge tone="accent">Selesai</Badge> : null}
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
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

      <Card className="border-dashed p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Materi interaktif</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Penjelasan lengkap, contoh kode, editor dengan live preview, dan
          latihan untuk pelajaran ini hadir di Fase 2. Untuk sekarang kamu
          bisa menandai pelajaran ini selesai setelah membaca tujuannya, atau
          kembali nanti saat materi interaktif sudah tersedia.
        </p>
        <button
          type="button"
          onClick={() => toggleLesson(path.id, lesson.id)}
          className={`mt-4 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
            done
              ? "border border-line bg-surface text-ink hover:border-line-strong"
              : "bg-accent text-white hover:bg-accent-strong"
          }`}
        >
          {done ? "Batalkan tanda selesai" : "Tandai selesai"}
        </button>
      </Card>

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
