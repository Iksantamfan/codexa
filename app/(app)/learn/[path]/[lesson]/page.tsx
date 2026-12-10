import { notFound } from "next/navigation";
import LessonContent from "@/components/LessonContent";
import { getLesson } from "@/lib/curriculum";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string; lesson: string }>;
}) {
  const { path, lesson } = await params;
  const found = getLesson(path, lesson);
  if (!found) return { title: "Pelajaran tidak ditemukan - Codexa" };
  return {
    title: `${found.lesson.title} - ${found.path.title} - Codexa`,
    description: found.lesson.description,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ path: string; lesson: string }>;
}) {
  const { path, lesson } = await params;
  const found = getLesson(path, lesson);
  if (!found) notFound();
  return <LessonContent path={found.path} lesson={found.lesson} />;
}
