import { notFound } from "next/navigation";
import { STAGE_B } from "@/content/stage-b";
import { StageBLessonContent } from "../lesson-content";

export function generateStaticParams() {
  return STAGE_B.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = STAGE_B.find((item) => item.id === id);
  return { title: lesson ? `${id.toUpperCase()} ${lesson.title} | Voice Lab` : "Stage B | Voice Lab" };
}

export default async function StageBLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = STAGE_B.findIndex((lesson) => lesson.id === id);
  const lesson = STAGE_B[index];
  if (!lesson) notFound();
  const { id: lessonId, title, goal, terms, theory, performance, fieldwork, practice, expected, quiz } = lesson;
  const next = STAGE_B[index + 1];
  return <StageBLessonContent key={lessonId} lesson={{ id: lessonId, title, goal, terms, theory, performance, fieldwork, practice, expected, quiz }}
    next={next && { id: next.id, title: next.title }} />;
}
