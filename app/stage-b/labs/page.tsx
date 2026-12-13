import Link from "next/link";
import { STAGE_B } from "@/content/stage-b";
import { WorkbookStatus } from "@/features/workbook/navigation";
import { Badge } from "@/components/ds";

export const metadata = { title: "Stage B workbook | Voice Lab" };

export default function StageBLabsPage() {
  return (
    <div className="workbook-overview" lang="en">
      <header className="hero">
        <Badge icon="book">Stage B workbook</Badge>
        <h1>Labs</h1>
        <p>{STAGE_B.length} Python labs</p>
        <Link href="/stage-b">Stage B course map</Link>
      </header>
      <div className="workbook-cards">
        {STAGE_B.map(({ id, title }) => (
            <Link key={id} className="card workbook-card" href={`/stage-b/labs/${id}`}>
              <span className="workbook-kicker">{id.toUpperCase()}</span>
              <h2>{title}</h2>
              <p className="caption">Python</p>
              <div className="workbook-card-bottom"><WorkbookStatus code={id} /><span>Open lab →</span></div>
            </Link>
        ))}
      </div>
    </div>
  );
}
