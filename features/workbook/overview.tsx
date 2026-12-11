"use client";
import Link from "next/link";
import { useState } from "react";
import { WORKBOOK_INDEX } from "@/content/workbook/index";
import { useT } from "@/lib/state";
import { Badge } from "@/components/ds";
import { WorkbookStatus } from "./navigation";

export function WorkbookOverview() {
  const T = useT(); const [kind, setKind] = useState(""); const [tool, setTool] = useState("");
  const kinds = [...new Set(WORKBOOK_INDEX.map(l => l.kind))];
  const tools = [...new Set(WORKBOOK_INDEX.flatMap(l => l.tools))].sort();
  const labs = WORKBOOK_INDEX.filter(l => (!kind || l.kind === kind) && (!tool || (l.tools as readonly string[]).includes(tool)));
  const kindText = (k: string) => ({ setup: T("Setup", "Tayyari"), code: T("Code", "Code"), drawing: T("Drawing", "Naqsha"), questions: T("Questions", "Sawalat"), capture: T("Capture", "Capture"), writing: T("Writing", "Likhai") }[k] ?? k);
  return <div className="workbook-overview"><header className="hero"><Badge icon="book">{T("Stage A · Workbook", "Stage A · Workbook")}</Badge><h1>{T("Labs", "Labs")}</h1><p>{T("19 labs · Sessions 06–26", "19 labs · Sessions 06–26")}</p></header>
    <div className="workbook-filters"><label>{T("Kind", "Qisam")}<select aria-label={T("Kind", "Qisam")} value={kind} onChange={e => setKind(e.target.value)}><option value="">{T("All kinds", "Tamam qisamain")}</option>{kinds.map(k => <option key={k} value={k}>{kindText(k)}</option>)}</select></label><label>{T("Tool", "Tool")}<select aria-label={T("Tool", "Tool")} value={tool} onChange={e => setTool(e.target.value)}><option value="">{T("All tools", "Tamam tools")}</option>{tools.map(t => <option key={t}>{t}</option>)}</select></label><p role="status">{labs.length}/19 {T("labs", "labs")}</p></div>
    <div className="workbook-cards">{labs.map(l => <Link key={l.code} href={`/labs/${l.code}`} className="card workbook-card"><span className="workbook-kicker">{l.number.toString().padStart(2,"0")} · {l.code === "sip-lesson-1" ? "Optional" : l.code.toUpperCase()}</span><h2 lang="en">{l.name}</h2><p>{T("Session", "Session")} {l.session.toString().padStart(2,"0")} · {kindText(l.kind)}</p><p className="caption" lang="en">{l.tools.join(" · ")}</p><div className="workbook-card-bottom"><WorkbookStatus code={l.code}/><span>{T("Open lab", "Lab kholein")} →</span></div></Link>)}</div>
    {!labs.length && <p>{T("No labs match these filters.", "In filters se koi lab nahi mila.")}</p>}
  </div>;
}
