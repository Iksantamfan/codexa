import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectDetailView from "@/components/ProjectDetail";
import { PROJECTS } from "@/lib/curriculum";
import { getProjectDetail } from "@/lib/project-details";

export function generateStaticParams() {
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
      title: `${project.title} - Projects - Codexa`,
      description: project.description,
    };
  } catch {
    return { title: "Proyek tidak ditemukan - Codexa" };
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);
  const detail = getProjectDetail(id);
  if (!project || !detail) notFound();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink hover:underline"
        >
          Kembali ke Projects
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {project.description}
        </p>
      </div>
      <ProjectDetailView project={project} detail={detail} />
    </div>
  );
}
