"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card, SectionTitle } from "@/components/ui";
import { getLesson } from "@/lib/curriculum";
import { getBugCase } from "@/lib/bug-cases";
import { parseLessonKey } from "@/lib/review";
import {
  loadErrorLog,
  weekRangeLabel,
  weekTotal,
  weeklySummary,
  ERROR_LOG_KEY,
  type WeeklyPatternRow,
} from "@/lib/error-patterns";

/**
 * Kartu "Pola kesalahan minggu ini" di dashboard. Merangkum jenis
 * kesalahan yang paling sering muncul minggu ini (Senin sampai hari
 * ini) dari log lokal: pesan error, analisis statis saat Jalankan
 * gagal, dan jawaban kuis yang salah. Kalau belum ada data, tampilkan
 * pesan jujur, bukan angka karangan.
 */

export default function ErrorPatternCard() {
  const [rows, setRows] = useState<WeeklyPatternRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [weekLabel, setWeekLabel] = useState("");
  const [showAll, setShowAll] = useState(false);

  // Muat log setelah mount supaya HTML server dan hasil hydrate
  // pertama tetap sama. Dengarkan juga perubahan dari tab lain.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const reload = () => {
      const log = loadErrorLog();
      setRows(weeklySummary(log));
      setTotal(weekTotal(log));
      setWeekLabel(weekRangeLabel());
    };
    reload();
    const onStorage = (event: StorageEvent) => {
      if (event.key === ERROR_LOG_KEY) reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Selesaikan getLesson/getBugCase sekali per baris, bukan tiap render:
  // sebelumnya getLesson dipanggil per baris di dalam map tiap render.
  const visibleRows = useMemo(() => {
    if (rows === null) return null;
    const visible = showAll ? rows : rows.slice(0, 3);
    return visible.map((row) => {
      const parsed = parseLessonKey(row.lessonKey);
      const found = parsed
        ? getLesson(parsed.pathId, parsed.lessonId)
        : undefined;
      const bugCase = row.pattern.bugCaseId
        ? getBugCase(row.pattern.bugCaseId)
        : undefined;
      return { row, found, bugCase };
    });
  }, [rows, showAll]);

  if (rows === null || visibleRows === null) return null;
  const visible = visibleRows;
  const hasMore = rows.length > 3;

  return (
    <section>
      <SectionTitle
        title="Pola kesalahan minggu ini"
        subtitle="Kesalahan yang paling sering muncul, biar tahu apa yang perlu dilatih."
      />
      <Card className="p-5">
        <p className="text-xs font-medium text-muted">
          Minggu {weekLabel}
        </p>
        {rows.length === 0 ? (
          <div className="mt-3">
            <p className="text-sm font-semibold text-ink">
              Belum ada data minggu ini.
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Terus belajar, setiap error dan jawaban kuis yang salah dicatat
              di perangkat ini dan dirangkum di sini.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Total {total} kesalahan tercatat minggu ini.
            </p>
            <ol className="mt-4 space-y-5">
              {visible.map(({ row, found, bugCase }, i) => {
                return (
                  <li
                    key={row.pattern.id}
                    className="border-b border-line pb-5 last:border-b-0 last:pb-0"
                  >
                    <p className="flex flex-wrap items-baseline gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-ink">
                        {i + 1}
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {row.pattern.title}
                      </span>
                      <span className="text-xs font-medium text-muted">
                        {row.count} kali
                      </span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {row.pattern.explanation}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {found ? (
                        <Link
                          href={`/learn/${found.path.id}/${found.lesson.id}`}
                          className="text-sm font-medium text-accent underline decoration-line underline-offset-4 hover:decoration-accent"
                        >
                          Pelajari lagi: {found.lesson.title}
                        </Link>
                      ) : null}
                      {bugCase ? (
                        <Link
                          href={`/detektif-bug/${bugCase.id}`}
                          className="text-sm font-medium text-accent underline decoration-line underline-offset-4 hover:decoration-accent"
                        >
                          Latihan mini: {bugCase.title}
                        </Link>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
            {hasMore ? (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="mt-4 min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-line-strong"
              >
                {showAll
                  ? "Tampilkan 3 teratas saja"
                  : `Lihat semua pola (${rows.length})`}
              </button>
            ) : null}
          </>
        )}
      </Card>
    </section>
  );
}
