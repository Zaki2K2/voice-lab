import { STAGES } from "@/content";
import { StageCheck } from "@/features/course/StageCheck";

export function generateStaticParams() {
  return STAGES.map((s) => ({ stage: s.id }));
}

export default async function Page({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = await params;
  return <StageCheck stageId={stage} />;
}
