"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { Card } from "@/components/ui";
import {
  levelForScore,
  loadPlacement,
  recommendedStart,
  type PlacementResult,
} from "@/lib/placement";

/**
 * Kartu tes penempatan di dashboard. Kalau belum ada hasil, mengajak
 * pengguna baru mengikuti tes. Kalau sudah ada, menampilkan level,
 * skor, dan tombol mulai dari pelajaran yang disarankan.
 */

export default function PlacementCard() {
  const { progress } = useProgress();
  const [mounted, setMounted] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMounted(true);
    setResult(loadPlacement());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Sebelum mount, tampilkan rangka kartu dengan tinggi yang sama
  // supaya konten tidak menggeser halaman saat hasil dimuat (CLS).
  if (!mounted) {
    return (
      <Card className="p-5" aria-busy="true">
        <div className="h-5 w-32 animate-pulse rounded bg-surface-soft" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-surface-soft" />
        <div className="mt-1 h-4 w-2/3 animate-pulse rounded bg-surface-soft" />
        <div className="mt-4 h-11 w-40 animate-pulse rounded-lg bg-surface-soft" />
      </Card>
    );
  }

  if (!result) {
    return (
      <Card className="p-5">
        <h2 className="text-base font-semibold text-ink">
          Baru di sini?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Ikuti tes penempatan 5 menit, 12 soal. Hasilnya menentukan dari
          mana kamu sebaiknya mulai, supaya tidak mengulang yang sudah
          kamu kuasai.
        </p>
        <Link
          href="/tes-penempatan"
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Ikuti tes penempatan
        </Link>
      </Card>
    );
  }

  const level = levelForScore(result.score);
  const start = recommendedStart(result.skipped, progress.completed);

  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-ink">
        Tes penempatan
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Level kamu:{" "}
        <span className="font-semibold text-ink">{level.title}</span>, skor{" "}
        {result.score} dari {result.total} benar.
        {result.skipped.length > 0
          ? ` ${result.skipped.length} pelajaran bisa dilewati.`
          : ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {start ? (
          <Link
            href={`/learn/${start.pathId}/${start.lessonId}`}
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Mulai: {start.title}
          </Link>
        ) : (
          <Link
            href="/learn"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Lihat semua pelajaran
          </Link>
        )}
        <Link
          href="/tes-penempatan"
          className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
        >
          Ulangi tes
        </Link>
      </div>
    </Card>
  );
}
