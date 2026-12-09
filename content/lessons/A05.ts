import type { LessonInput } from "../schema";

// The fully filled reference lesson. Self-check questions and chapter notes are written by the course owner (TODO(content)).
const lesson: LessonInput = {
  id: "A05",
  stageId: "A",
  title: "Loudness: dBFS, RMS, clipping, noise floor",
  duration: "5:19",
  source: "voltek",
  labFolder: "L5",
  teaches:
    "dBFS = 20·log10(RMS / full scale); peak vs RMS; clipping as saturated samples; noise floor and SNR. Typical numbers from the course test calls: caller speech about −35 to −19 dBFS, quiet room about −66 dBFS. These are the quantities a voice gate and a VAD threshold work on.",
  youCan: "Measure the loudness of a clip and spot clipping numerically.",
  lab: "Compute per-20 ms dBFS for a call recording and plot it.",
  chapters: [
    { time: "0:00", title: "Levels on real calls" },
    { time: "0:24", title: "Full scale and dBFS" },
    { time: "1:11", title: "RMS over a 20 ms window" },
    { time: "1:40", title: "The dBFS formula" },
    { time: "2:40", title: "Level over time and peak" },
    { time: "3:18", title: "Clipping" },
    { time: "4:08", title: "Noise floor and SNR" },
    { time: "5:01", title: "Lab" },
  ],
  terms: [],
  formulas: [{ label: "dBFS", tex: "\\mathrm{dBFS} = 20\\cdot\\log_{10}\\!\\left(\\frac{\\mathrm{RMS}}{\\text{full scale}}\\right)" }],
  keyNumbers: [
    { value: "−35 to −19 dBFS", meaning: "caller speech on the test calls" },
    { value: "≈ −66 dBFS", meaning: "quiet room" },
    { value: "20 ms", meaning: "analysis window" },
  ],
  widget: "dbfs-meter",
  interactiveRoute: "/a05",
  selfCheck: [],
};

export default lesson;
