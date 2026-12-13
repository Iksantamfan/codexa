import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui";
import { PROJECTS } from "@/lib/curriculum";
import { getProjectDetail } from "@/lib/project-details";
import {
  buildPreviewDoc,
  languageFromName,
  type WorkspaceFile,
} from "@/lib/workspace";

/**
 * Preview publik proyek terpandu (Fitur Argon 5).
 * Rute ini di luar grup (app), jadi tidak memakai layout yang meminta
 * login. Proxy menandainya sebagai rute publik. Yang ditampilkan hanya
 * file awal proyek terpandu, tidak ada data pengguna.
 */
export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const project = PROJECTS.find((p) => p.id === id);
    if (!project) return { title: "Proyek tidak ditemukan - Codexa" };
    return {
      title: `${project.title} - Codexa`,
      description: project.description,
    };
  } catch {
    return { title: "Proyek tidak ditemukan - Codexa" };
  }
}

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);
  const detail = getProjectDetail(id);
  if (!project || !detail) notFound();

  // ID dan updatedAt dibuat deterministik dari nama file: preview hanya
  // memakai name, language, dan content, jadi tidak butuh nilai acak.
  const files: WorkspaceFile[] = detail.starterFiles
    .map((f) => {
      const language = languageFromName(f.name);
      if (!language) return null;
      return {
        id: `share-${f.name}`,
        name: f.name,
        language,
        content: f.content,
        updatedAt: 0,
      } satisfies WorkspaceFile;
    })
    .filter((f): f is WorkspaceFile => f !== null);

  const { srcDoc, note } = buildPreviewDoc(files, null);

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/register" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
              {"</>"}
            </span>
            <span className="text-base font-bold text-ink">Codexa</span>
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Daftar gratis
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{project.minutes} menit</Badge>
            {project.skills.map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {project.description}
          </p>
        </div>

        <section aria-label="Preview proyek">
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line bg-surface-soft px-4 py-2.5">
              <span className="text-sm font-semibold text-ink">Preview</span>
              <span className="text-xs text-muted">Hanya lihat, tidak bisa diedit</span>
            </div>
            {srcDoc ? (
              <iframe
                title={`Preview ${project.title}`}
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="h-[480px] w-full bg-white"
              />
            ) : (
              <p className="p-4 text-sm text-muted">
                Preview belum tersedia untuk proyek ini.
              </p>
            )}
          </div>
          {note ? (
            <p className="mt-2 text-sm text-muted">{note}</p>
          ) : null}
        </section>

        <section className="rounded-xl border border-line bg-accent-soft/50 p-4 sm:p-5">
          <h2 className="text-base font-bold text-ink">
            Dibuat dengan Codexa
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Proyek ini adalah contoh hasil belajar di Codexa, platform belajar
            ngoding berbahasa Indonesia. Kamu juga bisa membuat yang sama,
            langkah demi langkah, langsung dari HP.
          </p>
          <Link
            href="/register"
            className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
          >
            Buat juga di Codexa
          </Link>
        </section>
      </main>
    </div>
  );
}
