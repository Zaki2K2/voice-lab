"use client";
import { useMemo } from "react";
import { spectrum } from "@/lib/audio";
import { Plot } from "@/components/Plot";

/** Spectrum plot: x axis = frequency (Hz), y axis = level (dB). marks = [{x, label, color}] */
export function SpecPlot({ x, rate, title, xmax, marks = [], ylim = [-140, 5] }: {
  x: Int16Array | Float64Array; rate: number; title: string; xmax?: number;
  marks?: { x: number; label: string; color: string }[]; ylim?: [number, number];
}) {
  const sp = useMemo(() => spectrum(x, rate), [x, rate]);
  return (
    <Plot
      title={title}
      series={[{ x: sp.f, y: sp.db }]}
      vlines={marks}
      xlim={[0, xmax ?? rate / 2]}
      ylim={ylim}
      xlabel="Frequency (Hz)"
      ylabel="Level (dB)"
      height={250}
    />
  );
}
