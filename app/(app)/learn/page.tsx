import LearnContent from "@/components/LearnContent";


export const metadata = {
  title: "Learn - Codexa",
  description: "Kurikulum HTML, CSS, dan JavaScript Codexa.",
};

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return <LearnContent q={q ?? ""} />;
}
