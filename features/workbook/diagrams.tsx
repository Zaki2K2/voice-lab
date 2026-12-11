"use client";
import { useId } from "react";
import type { WorkbookDiagram } from "@/content/workbook/types";

export function WorkbookDiagramView({ diagram }: { diagram: WorkbookDiagram }) {
  const id = useId().replace(/:/g, "");
  const nodes = diagram.nodes;
  if (nodes?.length) return <figure className="workbook-diagram"><svg role="img" aria-labelledby={`${id}-title ${id}-desc`} viewBox={`0 0 600 ${nodes.length * 85 + 25}`}><title id={`${id}-title`}>{diagram.title}</title><desc id={`${id}-desc`}>{nodes.map((n,i)=>`${i+1}. ${n.name}: ${n.detail}. ${n.format??""}`).join("; ")}</desc>{nodes.map((n,i) => <g key={i} transform={`translate(15,${i * 85 + 10})`}><rect width="570" height="55" rx="8" className="wb-svg-card"/><text x="15" y="23" className="wb-svg-title">{i+1}. {n.name}</text><text x="15" y="43">{n.detail}</text>{i < nodes.length-1 && <><path d="M30 55v27" className="wb-svg-line"/><text x="45" y="75">↓ {n.format}</text></>}</g>)}</svg><figcaption lang="en">{diagram.title} · p. {diagram.page}</figcaption></figure>;
  const messages = diagram.messages ?? [];
  const h = messages.length * 72 + 100;
  return <figure className="workbook-diagram"><svg viewBox={`0 0 600 ${h}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>{diagram.title}</title><desc id={`${id}-desc`}>{messages.map(m=>`${m.direction}: ${m.label}. ${m.note??""}`).join("; ")}</desc><defs><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs><text x="80" y="25" textAnchor="middle">Caller</text><text x="520" y="25" textAnchor="middle">Callee</text><path d={`M80 40V${h-15}M520 40V${h-15}`} className="wb-svg-line"/>{messages.map((m,i)=>{const y=75+i*72;return <g key={i}><path d={m.direction === "left" ? `M520 ${y}H80` : `M80 ${y}H520`} className="wb-svg-line" markerEnd={`url(#${id}-arrow)`} markerStart={m.direction === "both" ? `url(#${id}-arrow)` : undefined}/><text x="300" y={y-12} textAnchor="middle" className="wb-svg-title">{m.label}</text>{m.note && <text x="300" y={y+22} textAnchor="middle">{m.note}</text>}</g>;})}</svg><figcaption lang="en">{diagram.title} · p. {diagram.page}</figcaption></figure>;
}
