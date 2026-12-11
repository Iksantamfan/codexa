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
  completedChallengeIds,
} from "@/lib/challenge-progress";
import { loadPassedRemote } from "@/lib/challenge-submissions";

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export default function ChallengesContent() {
  const [passed, setPassed] = useState<string[]>([]);

  // Muat progres lokal dulu, lalu gabung hasil dari akun setelah mount.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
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
  // XP ikut berubah saat hasil dari perangkat lain masuk.
  const xp = CHALLENGES.filter((c) => passedSet.has(c.id)).reduce(
    (sum, c) => sum + c.xp,
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Challenges
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Uji pemahaman dengan soal coding yang dinilai otomatis. Setiap soal
          punya test case dan penjelasan setelah kamu submit.
        </p>
        <p className="mt-3 text-sm font-medium text-ink">
          {passed.length} dari {CHALLENGES.length} tantangan lolos · {xp} XP
          tantangan
        </p>
      </header>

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
