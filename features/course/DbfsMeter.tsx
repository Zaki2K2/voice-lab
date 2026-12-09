"use client";
import type { Lesson } from "@/content/schema";
import { Plot } from "@/components/Plot";
import { Metric, useSlider } from "@/components/ui";
import { useT } from "@/lib/state";

/** Live dBFS meter for a sine at a chosen level: dBFS = 20·log10(RMS / full scale), RMS of a sine = peak / √2. Bands come from the lesson's key numbers. */
export function DbfsMeter({ lesson }: { lesson: Lesson }) {
  const T = useT();
  const [pct, slider] = useSlider("dbfs_meter_" + lesson.id, T("Amplitude of the sine (% of the maximum)", "Sine ka amplitude (maximum ka %)"), 1, 100, 50, 1);
  const peak = pct / 100;
  const rms = peak / Math.SQRT2;
  const db = 20 * Math.log10(rms);
  const dbPeak = 20 * Math.log10(peak);
  const bands = lesson.keyNumbers
    .map((k) => ({ ...k, nums: (k.value.match(/[−-]\d+/g) ?? []).map((s) => Number(s.replace("−", "-"))) }))
    .filter((k) => k.nums.length > 0);
  const x = Array.from({ length: 100 }, (_, i) => i + 1);
  const y = x.map((v) => 20 * Math.log10(v / 100 / Math.SQRT2));
  const hit = bands.find((b) => (b.nums.length === 2 ? db >= Math.min(...b.nums) && db <= Math.max(...b.nums) : Math.abs(db - b.nums[0]) <= 3));
  return (
    <div className="card">
      {slider}
      <div className="cols">
        <Metric label="RMS / full scale" value={rms.toFixed(3)} />
        <Metric label="dBFS (RMS)" value={`${db.toFixed(1)} dBFS`} />
      </div>
      <p className="caption mono">{T("Peak", "Peak")}: {dbPeak.toFixed(1)} dBFS</p>
      <Plot
        title="dBFS"
        xlabel={T("Amplitude (% of the maximum)", "Amplitude (maximum ka %)")} ylabel="dBFS (RMS)"
        series={[{ x, y }]} ylim={[-45, 0]} xlim={[1, 100]} height={240}
        hlines={bands.flatMap((b) => b.nums.map((n) => ({ y: n, label: `${b.value} · ${b.meaning}`, color: "var(--c-green)", dash: "6 4" })))}
        vlines={[{ x: pct, color: "var(--c-red)", label: `${db.toFixed(1)} dBFS` }]}
      />
      {hit && <p role="status"><b>{hit.value}</b> — {hit.meaning}</p>}
    </div>
  );
}
