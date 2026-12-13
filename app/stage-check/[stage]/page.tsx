import { STAGE_B } from "@/content/stage-b";
import { STAGES } from "@/content";
import { StageCheck } from "@/features/course/StageCheck";

export function generateStaticParams() {
  return [...STAGES.map((s) => ({ stage: s.id })), { stage: "B" }];
}

export default async function Page({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = await params;
  if (stage === "B") {
    const questions = STAGE_B.flatMap(({ id, quiz }) => quiz.map((question) => ({ ...question, lesson: id.toUpperCase() })));
    return <StageCheck stageId={stage} practice={{ title: "Stage B", href: "/stage-b", questions }} />;
  }
  return <StageCheck stageId={stage} />;
}
