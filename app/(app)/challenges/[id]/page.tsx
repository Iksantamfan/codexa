import Link from "next/link";
import { notFound } from "next/navigation";
import ChallengeRunner from "@/components/ChallengeRunner";
import { getChallenge } from "@/lib/challenges";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const challenge = getChallenge(id);
  if (!challenge) return { title: "Tantangan tidak ditemukan - Codexa" };
  return {
    title: `${challenge.title} - Challenges - Codexa`,
    description: challenge.description,
  };
}

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const challenge = getChallenge(id);
  if (!challenge) notFound();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/challenges"
          className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink hover:underline"
        >
          Kembali ke Challenges
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {challenge.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          {challenge.description}
        </p>
      </div>
      <ChallengeRunner challenge={challenge} />
    </div>
  );
}
