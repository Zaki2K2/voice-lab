"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WORKBOOK_INDEX } from "@/content/workbook/index";
import { useStore, useT } from "@/lib/state";
import { Badge, Icon, Progress } from "@/components/ds";
import { workbookState, type WorkbookProgress } from "./progress";

export function WorkbookStatus({ code }: { code: string }) {
  const { vals } = useStore(); const T = useT();
  const state = workbookState(vals[`workbook_${code}`] as WorkbookProgress | undefined);
  return <Badge kind={state === "done" ? "ok" : state === "doing" ? "accent" : undefined} icon={state === "done" ? "check" : state === "doing" ? "play" : "circle"}>{state === "done" ? T("Done", "Mukammal") : state === "doing" ? T("In progress", "Jari hai") : T("Not started", "Shuru nahi hua")}</Badge>;
}

export function WorkbookNavigation() {
  const path = usePathname(); const T = useT(); const { vals } = useStore();
  const groups = [...new Set(WORKBOOK_INDEX.map(l => l.group))];
  const groupTitle = (group: string) => group.startsWith("Sound") ? T(group, "Awaaz aur audio A01?A06") : group.startsWith("Packets") ? T(group, "Packets aur codecs A07?A08") : group.startsWith("SIP") ? T(group, "SIP aur SDP A09?A12") : group.startsWith("Captures") ? T(group, "Captures aur networks A13?A15") : group.startsWith("Web") ? T(group, "Web transport A16?A17") : T(group, "Tayyari");
  return <details className="workbook-nav" open={path.startsWith("/labs") || undefined}>
    <summary><Icon name="list" /> {T("Labs", "Labs")}</summary>
    <Link href="/labs" className="navlink" aria-current={path === "/labs" ? "page" : undefined}>{T("All 19 labs", "Tamam 19 labs")} →</Link>
    {groups.map(group => <div key={group}><p className="group">{groupTitle(group)}</p>{WORKBOOK_INDEX.filter(l => l.group === group).map(l => {
      const state = workbookState(vals[`workbook_${l.code}`] as WorkbookProgress | undefined);
      const status = state === "done" ? T("Done", "Mukammal") : state === "doing" ? T("In progress", "Jari hai") : T("Not started", "Shuru nahi hua");
      return <Link key={l.code} href={`/labs/${l.code}`} className="navlink workbook-navlink" aria-current={path === `/labs/${l.code}` ? "page" : undefined}><Icon name={state === "done" ? "check" : state === "doing" ? "play" : "circle"} label={status}/><span className="txt"><span className="caption">{l.number}. {l.code === "setup" ? "Setup" : l.code === "sip-lesson-1" ? "Optional" : l.code.toUpperCase()}</span> <span lang="en">{l.name}</span></span></Link>;
    })}</div>)}
  </details>;
}

export function WorkbookHome() {
  const T = useT(); const { vals } = useStore();
  const done = WORKBOOK_INDEX.filter(l => workbookState(vals[`workbook_${l.code}`] as WorkbookProgress | undefined) === "done").length;
  return <section className="card workbook-home"><div><Badge icon="book">{T("Labs", "Labs")}</Badge><h2>{T("Stage A workbook", "Stage A workbook")}</h2><p>{T("19 labs · Sessions 06–26", "19 labs · Sessions 06–26")}</p><p>{done}/19 {T("labs done", "labs mukammal")}</p><Progress value={done} max={19} label={T("Workbook progress", "Workbook ki progress")}/><details><summary>{T("Progress per lab", "Har lab ki progress")}</summary><ul>{WORKBOOK_INDEX.map(l=><li key={l.code}><Link href={`/labs/${l.code}`} lang="en">{l.number}. {l.name}</Link> <WorkbookStatus code={l.code}/></li>)}</ul></details></div><Link href="/labs" className="btn primary">{T("Open Labs", "Labs kholein")} →</Link></section>;
}
