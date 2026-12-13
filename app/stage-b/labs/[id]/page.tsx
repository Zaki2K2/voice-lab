import Link from "next/link";
import { notFound } from "next/navigation";
import { STAGE_B } from "@/content/stage-b";
import { StageBLab } from "../lab";

export function generateStaticParams() {
  return STAGE_B.map(({ id }) => ({ id }));
}

export default async function StageBLabPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = STAGE_B.findIndex((lesson) => lesson.id === id);
  const lesson = STAGE_B[index];
  if (!lesson) notFound();
  const previous = STAGE_B[index - 1];
  const next = STAGE_B[index + 1];

  return (
    <article className="workbook-page" lang="en">
      <StageBLab lesson={lesson} />
      <nav className="workbook-footer" aria-label="Stage B lab navigation">
        {previous && <Link className="btn" href={`/stage-b/labs/${previous.id}`}>Previous lab {previous.id.toUpperCase()}</Link>}
        <Link className="btn primary" href={`/stage-b/${id}#performance`}>Return to performance check</Link>
        {next && <Link className="btn" href={`/stage-b/labs/${next.id}`}>Next lab {next.id.toUpperCase()}</Link>}
      </nav>
    </article>
  );
}
