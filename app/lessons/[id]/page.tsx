import { LESSONS } from "@/content";
import { LessonPage } from "@/features/course/LessonPage";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LessonPage id={id} />;
}
