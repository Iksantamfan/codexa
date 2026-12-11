"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Card, SectionTitle } from "./ui";
import {
  BUG_CASES,
  BUG_LEVEL_LABEL,
  BUG_LEVEL_ORDER,
  bugCasesByLevel,
  totalBugCaseXp,
  type BugLevel,
} from "@/lib/bug-cases";
import { bugCaseXp, completedBugCaseIds } from "@/lib/bug-progress";

const LANGUAGE_LABEL: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export default function BugCasesContent() {
  const [solved, setSolved] = useState<string[]>([]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setSolved(completedBugCaseIds());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const solvedSet = new Set(solved);
  const xp = bugCaseXp();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Detektif Bug
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Kode di bawah ini sengaja dirusak. Perhatikan gejalanya, bandingkan
          dengan target, lalu perbaiki sampai preview-nya cocok. Tidak ada
          hukuman kalau salah, setiap percobaan justru melatih mata detektifmu.
        </p>
        <p className="mt-3 text-sm font-medium text-ink">
          {BUG_CASES.filter((c) => solvedSet.has(c.id)).length} dari{" "}
          {BUG_CASES.length} kasus terpecahkan · {xp} dari {totalBugCaseXp()}{" "}
          XP detektif
        </p>
      </header>

      {BUG_LEVEL_ORDER.map((level: BugLevel) => {
        const list = bugCasesByLevel(level);
        const doneCount = list.filter((c) => solvedSet.has(c.id)).length;
        return (
          <section key={level}>
            <SectionTitle
              title={BUG_LEVEL_LABEL[level]}
              subtitle={`${doneCount} dari ${list.length} terpecahkan`}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((bugCase, index) => {
                const done = solvedSet.has(bugCase.id);
                return (
                  <Link
                    key={bugCase.id}
                    href={`/detektif-bug/${bugCase.id}`}
                    className="block min-h-11 rounded-card"
                  >
                    <Card className="flex h-full flex-col p-5 transition-colors hover:border-line-strong">
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft font-mono text-sm font-bold text-accent-ink">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {done ? (
                          <Badge tone="accent">Terpecahkan</Badge>
                        ) : (
                          <Badge tone="soft">Belum terpecahkan</Badge>
                        )}
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-ink">
                        {bugCase.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">
                        {bugCase.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        <Badge>{LANGUAGE_LABEL[bugCase.language]}</Badge>
                        <Badge tone="soft">{bugCase.xp} XP</Badge>
                        <Badge tone="soft">
                          {bugCase.tests.length} test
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
