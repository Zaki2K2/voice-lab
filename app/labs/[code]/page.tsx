import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { WORKBOOK_LABS } from "@/content/workbook/labs";
import { WorkbookPage } from "@/features/workbook/page";
import type { RunEvidence } from "@/features/workbook/evidence";

export function generateStaticParams() { return WORKBOOK_LABS.map(l=>({code:l.code})); }
export async function generateMetadata({params}:{params:Promise<{code:string}>}) { const {code}=await params;const lab=WORKBOOK_LABS.find(l=>l.code===code);return { title: `${lab?.name??"Lab"} · Voice Lab` }; }
export default async function Page({params}:{params:Promise<{code:string}>}) {
  const {code}=await params;const i=WORKBOOK_LABS.findIndex(l=>l.code===code);if(i<0)notFound();
  let evidence:RunEvidence|null=null;
  try { evidence=JSON.parse(await readFile(path.join(process.cwd(),"labs",code,"output","run.json"),"utf8")); } catch { /* No claimed run without captured evidence. */ }
  return <WorkbookPage lab={WORKBOOK_LABS[i]} evidence={evidence} previous={WORKBOOK_LABS[i-1]} next={WORKBOOK_LABS[i+1]}/>;
}
