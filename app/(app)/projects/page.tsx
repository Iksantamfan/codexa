import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { PROJECTS } from "@/lib/curriculum";

export const metadata = {
  title: "Projects - Codexa",
  description: "Proyek terpandu Codexa: belajar dengan membangun aplikasi nyata.",
};

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Projects
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          Belajar dengan membangun aplikasi nyata. Setiap proyek punya tujuan,
          keterampilan yang dipakai, dan langkah demi langkah. Buka satu
          proyek untuk melihat panduan lengkapnya.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {PROJECTS.map((project, index) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="block min-h-11 rounded-card"
          >
            <Card className="flex h-full flex-col p-5 transition-colors hover:border-line-strong sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft font-mono text-sm font-bold text-accent-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Badge tone="soft">Panduan lengkap</Badge>
              </div>
              <h2 className="mt-4 text-base font-semibold text-ink">{project.title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">
                {project.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.skills.map((skill) => (
                  <Badge key={skill}>{skill}</Badge>
                ))}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
                {project.milestones} langkah · sekitar {project.minutes} menit
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
