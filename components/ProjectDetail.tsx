"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Card, SectionTitle } from "./ui";
import ShareProject from "./ShareProject";
import type { Project } from "@/lib/curriculum";
import type { ProjectDetail } from "@/lib/project-details";
import {
  languageFromName,
  newFileId,
  saveLocalFiles,
  type WorkspaceFile,
} from "@/lib/workspace";
import {
  deleteRemoteFile,
  getWorkspaceUserId,
  loadRemoteFiles,
  upsertRemoteFile,
} from "@/lib/workspace-sync";

/**
 * Detail proyek terpandu: overview, syarat, tujuan, langkah demi
 * langkah yang bisa dicentang, kriteria selesai, dan tombol untuk
 * menyalin file awal proyek ke workspace.
 * Centang milestone tersimpan di perangkat ini saja.
 */

export default function ProjectDetailView({
  project,
  detail,
}: {
  project: Project;
  detail: ProjectDetail;
}) {
  const router = useRouter();
  const storageKey = `codexa-project-milestones-${project.id}`;
  const [checked, setChecked] = useState<number[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedNote, setSeedNote] = useState("");

  // Muat centang milestone dari localStorage setelah mount, supaya
  // HTML server dan hasil hydrate pertama tetap sama.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setChecked(parsed.filter((n): n is number => typeof n === "number"));
        }
      }
    } catch {
      // Penyimpanan tidak tersedia, mulai dari kosong.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const toggleStep = (index: number) => {
    setChecked((prev) => {
      const next = prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Abaikan.
      }
      return next;
    });
  };

  const allDone =
    detail.steps.length > 0 && checked.length === detail.steps.length;

  const startInWorkspace = async () => {
    if (seeding) return;
    const ok = window.confirm(
      "File workspace saat ini akan diganti dengan file awal proyek ini. Lanjut?",
    );
    if (!ok) return;
    setSeeding(true);
    const files: WorkspaceFile[] = detail.starterFiles
      .map((f) => {
        const language = languageFromName(f.name);
        if (!language) return null;
        return {
          id: newFileId(),
          name: f.name,
          language,
          content: f.content,
          updatedAt: Date.now(),
        } satisfies WorkspaceFile;
      })
      .filter((f): f is WorkspaceFile => f !== null);
    saveLocalFiles(files);
    // Kalau sudah masuk, samakan juga file akun supaya workspace
    // tidak menimpa file proyek dengan file lama dari akun.
    const uid = await getWorkspaceUserId();
    if (uid) {
      const remote = await loadRemoteFiles(uid);
      if (remote) {
        const names = new Set(files.map((f) => f.name));
        await Promise.all(
          remote
            .filter((r) => names.has(r.name))
            .map((r) => deleteRemoteFile(uid, r.id)),
        );
      }
      await Promise.all(files.map((f) => upsertRemoteFile(uid, f)));
    }
    setSeedNote("File proyek disalin ke workspace, membuka workspace...");
    router.push("/workspace");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{project.minutes} menit</Badge>
        <Badge tone="soft">{detail.steps.length} langkah</Badge>
        {project.skills.map((skill) => (
          <Badge key={skill}>{skill}</Badge>
        ))}
      </div>

      <p className="max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {detail.overview}
      </p>

      <div>
        <button
          type="button"
          onClick={startInWorkspace}
          disabled={seeding}
          className="min-h-11 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
        >
          {seeding ? "Menyalin file..." : "Mulai di Workspace"}
        </button>
        {seedNote ? (
          <p className="mt-2 text-sm text-muted">{seedNote}</p>
        ) : (
          <p className="mt-2 text-sm text-muted">
            File awal proyek disalin ke workspace. File workspace saat ini
            akan diganti.
          </p>
        )}
      </div>

      <ShareProject projectId={project.id} projectTitle={project.title} />

      <section>
        <SectionTitle title="Yang harus dibuat" />
        <ul className="space-y-2">
          {detail.requirements.map((req) => (
            <li key={req} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-ink" aria-hidden="true">
                ✓
              </span>
              {req}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle title="Yang kamu pelajari" />
        <ul className="space-y-2">
          {detail.goals.map((goal) => (
            <li key={goal} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {goal}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle
          title="Langkah demi langkah"
          subtitle={`${checked.length} dari ${detail.steps.length} selesai`}
        />
        <ol className="space-y-3">
          {detail.steps.map((step, index) => {
            const done = checked.includes(index);
            return (
              <li key={step.title}>
                <Card
                  className={`flex items-start gap-3 p-4 sm:p-5 ${
                    done ? "border-accent-soft bg-accent-soft/40" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleStep(index)}
                    aria-pressed={done}
                    aria-label={`${done ? "Batalkan" : "Tandai selesai"}: ${step.title}`}
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-sm font-bold transition-colors ${
                      done
                        ? "border-accent bg-accent text-white"
                        : "border-line-strong bg-surface text-ink-soft hover:border-accent"
                    }`}
                  >
                    {done ? "✓" : String(index + 1).padStart(2, "0")}
                  </button>
                  <div>
                    <h3
                      className={`text-sm font-semibold sm:text-base ${
                        done ? "text-accent-ink line-through" : "text-ink"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {step.detail}
                    </p>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
        {allDone ? (
          <p className="mt-4 rounded-lg bg-accent-soft px-4 py-3 text-sm font-medium text-accent-ink">
            Proyek selesai, bagus. Semua langkah sudah dicentang. Cek lagi
            kriterianya di bawah sebelum lanjut ke proyek berikut.
          </p>
        ) : null}
      </section>

      <section>
        <SectionTitle title="Kriteria selesai" />
        <ul className="space-y-2">
          {detail.criteria.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-ink" aria-hidden="true">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
