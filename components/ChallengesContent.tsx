"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card, SectionTitle } from "./ui";
import {
  CHALLENGES,
  LEVEL_LABEL,
  LEVEL_ORDER,
  challengesByLevel,
  type ChallengeLevel,
} from "@/lib/challenges";
import {
  MINI_JAM_XP,
  currentMiniJam,
  isMiniJamId,
  miniJamForWeek,
  parseMiniJamId,
} from "@/lib/mini-jam";
import {
  completedChallengeIds,
} from "@/lib/challenge-progress";
import { loadPassedRemote } from "@/lib/challenge-submissions";
import MiniJamCard from "./MiniJamCard";

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export default function ChallengesContent() {
  const [passed, setPassed] = useState<string[]>([]);
  // Dipakai untuk riwayat: tanggal hanya dihitung setelah mount supaya
  // prerender statis tidak memakai waktu build.
  const [mounted, setMounted] = useState(false);

  // Muat progres lokal dulu, lalu gabung hasil dari akun setelah mount.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMounted(true);
    const local = completedChallengeIds();
    setPassed(local);
    // Gabungkan hasil dari akun bila sudah masuk.
    loadPassedRemote().then((remote) => {
      if (!remote) return;
      setPassed((prev) => Array.from(new Set([...prev, ...remote])));
    });
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const passedSet = new Set(passed);
  // XP dihitung dari daftar lolos gabungan (lokal + akun), supaya total
  // XP ikut berubah saat hasil dari perangkat lain masuk. Mini-jam
  // dihitung terpisah karena tidak ada di daftar CHALLENGES.
  const regularXp = CHALLENGES.filter((c) => passedSet.has(c.id)).reduce(
    (sum, c) => sum + c.xp,
    0,
  );
  const miniJamPassed = passed.filter(isMiniJamId);
  const miniJamXp = miniJamPassed.length * MINI_JAM_XP;
  const xp = regularXp + miniJamXp;

  // Riwayat: mini-jam minggu lalu yang sudah lolos, terbaru dulu.
  // Minggu ini tidak masuk riwayat karena kartunya sudah tampil di atas.
  const currentWeekId = mounted
    ? currentMiniJam(new Date()).challenge.id
    : null;
  const history = mounted
    ? miniJamPassed
        .filter((id) => id !== currentWeekId)
        .map((id) => {
          const parsed = parseMiniJamId(id);
          if (!parsed) return null;
          return { id, ...miniJamForWeek(parsed.isoYear, parsed.isoWeek) };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null)
        .sort((a, b) => b.isoYear * 100 + b.isoWeek - (a.isoYear * 100 + a.isoWeek))
    : [];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Challenges
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Uji pemahaman dengan soal coding yang dinilai otomatis. Setiap soal
          punya test case dan penjelasan setelah kamu submit.
        </p>
        <p className="mt-3 text-sm font-medium text-ink">
          {CHALLENGES.filter((c) => passedSet.has(c.id)).length} dari{" "}
          {CHALLENGES.length} tantangan lolos · {xp} XP tantangan
          {miniJamXp > 0 ? ` (termasuk ${miniJamXp} XP mini-jam)` : ""}
        </p>
      </header>

      <Link href="/duel" className="block min-h-11 rounded-card">
        <Card className="flex items-center gap-3 p-5 transition-colors hover:border-line-strong">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent-ink" aria-hidden="true">
            VS
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">
              Duel Kode
            </span>
            <span className="block text-xs leading-relaxed text-muted">
              Tantang temanmu 1 lawan 1 dengan kode undangan, soal yang sama,
              siapa yang pertama lolos semua test menang.
            </span>
          </span>
          <span className="shrink-0 text-sm font-semibold text-accent-ink">
            Mainkan
          </span>
        </Card>
      </Link>

      <Link href="/detektif-bug" className="block min-h-11 rounded-card">
        <Card className="flex items-center gap-3 p-5 transition-colors hover:border-line-strong">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-base font-bold text-accent-ink" aria-hidden="true">
            ?
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-ink">
              Detektif Bug
            </span>
            <span className="block text-xs leading-relaxed text-muted">
              Kode sengaja dirusak, cari bug-nya sampai preview cocok dengan
              target. 10 kasus, HTML, CSS, dan JavaScript.
            </span>
          </span>
          <span className="shrink-0 text-sm font-semibold text-accent-ink">
            Mainkan
          </span>
        </Card>
      </Link>

      <MiniJamCard variant="full" passedIds={passed} />

      {history.length > 0 ? (
        <section>
          <SectionTitle
            title="Riwayat Mini-Jam"
            subtitle="Mini-jam minggu lalu yang sudah kamu selesaikan."
          />
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line">
              {history.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`/challenges/${row.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-soft"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {row.challenge.title}
                      </span>
                      <span className="block text-xs text-muted">
                        {row.label} · Tema {row.theme}
                      </span>
                    </span>
                    <Badge tone="accent">Lolos</Badge>
                    <span className="shrink-0 text-sm font-semibold text-ink">
                      {MINI_JAM_XP} XP
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ) : null}

      {LEVEL_ORDER.map((level: ChallengeLevel) => {
        const list = challengesByLevel(level);
        const doneCount = list.filter((c) => passedSet.has(c.id)).length;
        return (
          <section key={level}>
            <SectionTitle
              title={LEVEL_LABEL[level]}
              subtitle={`${doneCount} dari ${list.length} lolos`}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((challenge, index) => {
                const done = passedSet.has(challenge.id);
                return (
                  <Link
                    key={challenge.id}
                    href={`/challenges/${challenge.id}`}
                    className="block min-h-11 rounded-card"
                  >
                    <Card className="flex h-full flex-col p-5 transition-colors hover:border-line-strong">
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft font-mono text-sm font-bold text-accent-ink">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {done ? (
                          <Badge tone="accent">Lolos</Badge>
                        ) : (
                          <Badge tone="soft">Belum lolos</Badge>
                        )}
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-ink">
                        {challenge.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">
                        {challenge.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        <Badge>{LANGUAGE_LABEL[challenge.language]}</Badge>
                        <Badge tone="soft">{challenge.xp} XP</Badge>
                        <Badge tone="soft">
                          {challenge.tests.length} test
                        </Badge>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
