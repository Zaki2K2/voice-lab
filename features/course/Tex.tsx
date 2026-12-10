"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: block, output: "htmlAndMathml" }), [tex, block]);
  return <span className="tex" role="math" aria-label={tex} tabIndex={block ? 0 : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
