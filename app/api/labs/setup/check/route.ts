import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { RUNNER_DISABLED, runnerAllowed } from "@/features/workbook/runner-security";
import { stopProcess } from "@/features/workbook/runner-server";

export const runtime = "nodejs";
type Check = { name: string; command: string; args: string[]; tip: string; successText?: string };
const checks: Check[] = [
  { name: "Python + numpy", command: "uv", args: ["run", "python", "-c", "import sys, numpy; print(sys.version); print('numpy', numpy.__version__)"], tip: "winget install astral-sh.uv; uv add numpy (p. 40)" },
  { name: "ffmpeg", command: "ffmpeg", args: ["-version"], tip: "winget install ffmpeg (p. 40)" },
  { name: "SoX", command: "sox", args: ["--version"], tip: "winget install sox (or use numpy) (p. 40)" },
  { name: "tshark", command: "tshark", args: ["--version"], tip: "Wireshark installer (includes tshark, Npcap) (p. 40)" },
  { name: "sngrep", command: "sngrep", args: ["--version"], tip: "Linux/macOS or WSL only (p. 40)" },
  { name: "git check-ignore .env", command: "git", args: ["check-ignore", ".env"], tip: "Keep .env out of git (p. 3)", successText: ".env" },
];
async function run(check: Check) {
  let command = check.command;
  if (command === "sox" && process.platform === "win32" && process.env.LOCALAPPDATA) {
    // A running terminal may predate winget's PATH update.
    const packages = path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Packages");
    try {
      const packageName = (await fs.readdir(packages)).find((name) => name.startsWith("ChrisBagwell.SoX_"));
      if (packageName) {
        const root = path.join(packages, packageName);
        for (const name of await fs.readdir(root)) {
          const candidate = path.join(root, name, "sox.exe");
          try { if ((await fs.stat(candidate)).isFile()) { command = candidate; break; } } catch { /* not the executable folder */ }
        }
      }
    } catch { /* regular PATH lookup will report a missing tool */ }
  }
  return new Promise<{ name: string; ok: boolean; output: string; tip: string }>((resolve) => {
    let output = "", completed = false;
    const child = spawn(/* turbopackIgnore: true */ command, check.args, { cwd: process.cwd(), shell: false, windowsHide: true, detached: process.platform !== "win32", env: { ...process.env, PYTHONIOENCODING: "utf-8" }, stdio: ["ignore", "pipe", "pipe"] });
    const finish = (ok: boolean) => { if (!completed) { completed = true; clearTimeout(timeout); resolve({ name: check.name, ok: ok && (!check.successText || output.includes(check.successText)), output: output.slice(0, 8192), tip: check.tip }); } };
    const timeout = setTimeout(() => { stopProcess(child); output += "\nCheck timed out."; finish(false); }, 15000);
    const append = (chunk: Buffer) => { if (output.length < 8192) output += chunk.toString("utf8"); };
    child.stdout.on("data", append); child.stderr.on("data", append);
    child.on("error", (error) => { output += error.message; finish(false); });
    child.on("close", (code) => finish(code === 0));
  });
}
export async function GET(request: Request) {
  if (!runnerAllowed(request)) return Response.json({ error: RUNNER_DISABLED }, { status: 403 });
  return Response.json({ checks: await Promise.all(checks.map(run)) }, { headers: { "Cache-Control": "no-store" } });
}
