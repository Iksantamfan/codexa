"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card } from "./ui";
import { Skeleton } from "./Skeleton";
import {
  MINI_JAM_XP,
  currentMiniJam,
  formatCountdown,
  weekEndCountdown,
} from "@/lib/mini-jam";
import { completedChallengeIds } from "@/lib/challenge-progress";
import { loadPassedRemote } from "@/lib/challenge-submissions";

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

/**
 * Kartu Tantangan Minggu Ini. Dipakai di dashboard (ringkas) dan di
 * halaman Challenges (lengkap). Tanggal dihitung setelah mount agar
 * prerender statis tidak memakai waktu build, dan hitung mundur
 * diperbarui tiap 30 detik supaya pergantian minggu ikut kebawa.
 * Kalau `passedIds` tidak diisi, kartu memuat sendiri status lolos
 * dari perangkat dan akun.
 */
export default function MiniJamCard({
  variant,
  passedIds,
}: {
  variant: "full" | "compact";
  passedIds?: string[];
}) {
  const [now, setNow] = useState<Date | null>(null);
  const [passed, setPassed] = useState<string[]>(passedIds ?? []);
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (passedIds) {
      setPassed(passedIds);
      return;
    }
    setPassed(completedChallengeIds());
    loadPassedRemote().then((remote) => {
      if (!remote) return;
      setPassed((prev) => Array.from(new Set([...prev, ...remote])));
    });
  }, [passedIds]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (now === null) {
    return (
      <Card className="p-5">
        <Skeleton className="h-4 w-40 max-w-full" />
        <Skeleton className="mt-2 h-6 w-56 max-w-full" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        <Skeleton className="mt-4 h-10 w-36 rounded-[10px]" />
      </Card>
    );
  }

  const jam = currentMiniJam(now);
  const countdown = formatCountdown(weekEndCountdown(now));
  const done = passed.includes(jam.challenge.id);
  const href = `/challenges/${jam.challenge.id}`;

  if (variant === "compact") {
    return (
      <Card className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-muted">
              Tantangan Minggu Ini
            </p>
            <h3 className="mt-1 text-lg font-bold leading-snug text-ink">
              {jam.challenge.title}
            </h3>
          </div>
          <Badge tone="accent">{MINI_JAM_XP} XP</Badge>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          Tema {jam.theme} · {jam.label}
        </p>
        <p className="mt-1 text-sm text-muted">
          Berakhir dalam {countdown}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            href={href}
            className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Mulai Mini-Jam
          </Link>
          {done ? <Badge tone="accent">Lolos</Badge> : null}
        </div>
      </Card>
    );
  }

  return (
    <Card className="sheen-strong p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-muted">
            Tantangan Minggu Ini · {jam.label}
          </p>
          <h2 className="mt-1 text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
            {jam.challenge.title}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Tema {jam.theme}: {jam.themeBlurb}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{LANGUAGE_LABEL[jam.challenge.language]}</Badge>
          <Badge tone="accent">{MINI_JAM_XP} XP</Badge>
          {done ? <Badge tone="accent">Lolos</Badge> : <Badge tone="soft">Belum lolos</Badge>}
        </div>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {jam.challenge.description}
      </p>
      <p className="mt-2 text-sm text-muted">
        Berakhir dalam {countdown} · Minggu 23:59 WIB
      </p>
      <div className="mt-4">
        <Link
          href={href}
          className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Mulai Mini-Jam
        </Link>
      </div>
    </Card>
  );
}
