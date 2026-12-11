import DuelRoom from "@/components/DuelRoom";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return {
    title: `Duel ${code.toUpperCase()} - Codexa`,
    description: "Ruang duel coding 1 lawan 1 di Codexa.",
  };
}

export default async function DuelRoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <DuelRoom code={code} />;
}
