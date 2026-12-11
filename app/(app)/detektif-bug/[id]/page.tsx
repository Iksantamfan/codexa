import Link from "next/link";
import { notFound } from "next/navigation";
import BugDetective from "@/components/BugDetective";
import { getBugCase } from "@/lib/bug-cases";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bugCase = getBugCase(id);
  if (!bugCase) return { title: "Kasus tidak ditemukan - Codexa" };
  return {
    title: `${bugCase.title} - Detektif Bug - Codexa`,
    description: bugCase.description,
  };
}

export default async function BugCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bugCase = getBugCase(id);
  if (!bugCase) notFound();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/detektif-bug"
          className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink hover:underline"
        >
          Kembali ke Detektif Bug
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {bugCase.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {bugCase.description}
        </p>
      </div>
      <BugDetective bugCase={bugCase} />
    </div>
  );
}
