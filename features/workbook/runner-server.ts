import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { isInside, safeLabCode, safeScriptName } from "./runner-security";

export const OUTPUT_LIMIT = 1024 * 1024;
export const RUN_TIMEOUT = 60_000;
const FILE_LIMIT = 64 * 1024 * 1024;
const TYPES: Record<string, string> = { ".png": "image/png", ".wav": "audio/wav", ".pcap": "application/vnd.tcpdump.pcap", ".txt": "text/plain; charset=utf-8" };
export type RunnerFile = { name: string; url: string; type: string };
const running = new Set<string>();

export async function labFolder(code: string) {
  if (!safeLabCode(code)) throw new Error("Unknown lab");
  const root = await fs.realpath(path.join(process.cwd(), "labs"));
  const folder = await fs.realpath(path.join(root, code));
  if (!isInside(root, folder)) throw new Error("Lab path is outside labs/");
  if ((await fs.lstat(path.join(root, code))).isSymbolicLink()) throw new Error("Lab links are not allowed");
  return folder;
}

async function copyInputs(from: string, to: string, budget = { bytes: 0 }) {
  for (const entry of await fs.readdir(from, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || ["output", "__pycache__"].includes(entry.name) || entry.isSymbolicLink()) continue;
    const source = path.join(from, entry.name), target = path.join(to, entry.name);
    if (entry.isDirectory()) { await fs.mkdir(target); await copyInputs(source, target, budget); }
    else if (entry.isFile()) {
      budget.bytes += (await fs.stat(source)).size;
      if (budget.bytes > 128 * 1024 * 1024) throw new Error("Lab input limit exceeded (128 MiB)");
      await fs.copyFile(source, target);
    }
  }
}

export function stopProcess(child: ChildProcess) {
  if (!child.pid) return;
  if (process.platform === "win32") {
    const killer = spawn(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "taskkill.exe"), ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true, shell: false, stdio: "ignore" });
    killer.on("error", () => child.kill("SIGKILL"));
  } else {
    try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); }
  }
}

export async function executeLab(code: string, body: unknown, signal: AbortSignal) {
  if (!body || typeof body !== "object") throw new Error("Invalid request");
  const { filename, files, inputs } = body as { filename?: unknown; files?: unknown; inputs?: unknown };
  if (typeof filename !== "string" || !safeScriptName(filename) || !files || typeof files !== "object" || Array.isArray(files)) throw new Error("Choose a Python workbook file");
  const folder = await labFolder(code);
  const edits = Object.entries(files);
  if (!edits.length || edits.length > 12) throw new Error("Invalid file count");
  for (const [name, value] of edits) {
    if (!safeScriptName(name) || typeof value !== "string" || Buffer.byteLength(value) > 256 * 1024) throw new Error("Invalid Python file");
    const original = path.join(folder, name);
    if (!(await fs.lstat(original)).isFile() || !isInside(folder, await fs.realpath(original))) throw new Error("File is not a workbook original");
  }
  if (!Object.hasOwn(files, filename)) throw new Error("Selected file missing");
  const inputEdits = inputs && typeof inputs === "object" && !Array.isArray(inputs) ? Object.entries(inputs) : [];
  for (const [name, value] of inputEdits) {
    if (name !== "answer.txt" || code !== "a17" || typeof value !== "string" || Buffer.byteLength(value) > 256 * 1024) throw new Error("Invalid learner input");
  }
  if (running.size >= 2 || running.has(code)) throw new Error("A lab is already running; wait for it to finish");
  if (signal.aborted) throw new Error("Run cancelled");
  running.add(code);
  try {
  const runsRoot = path.join(folder, ".runs");
  await fs.mkdir(runsRoot, { recursive: true });
  if ((await fs.lstat(runsRoot)).isSymbolicLink() || !isInside(folder, await fs.realpath(runsRoot))) throw new Error("Invalid runs folder");
  const runId = randomUUID();
  const runFolder = path.join(runsRoot, runId);
  await fs.mkdir(runFolder);
  await copyInputs(folder, runFolder);
  for (const [name, value] of edits) await fs.writeFile(path.join(runFolder, name), value as string, "utf8");
  for (const [name, value] of inputEdits) await fs.writeFile(path.join(runFolder, name), value as string, "utf8");
  // Capture workbook plt.show() calls without changing a workbook original.
  // The file lives only inside this run's temporary copy.
  await fs.writeFile(path.join(runFolder, "_runner_bootstrap.py"), [
    "import sys, runpy",
    "try:",
    " import matplotlib; matplotlib.use('Agg')",
    " import matplotlib.pyplot as plt",
    " def capture(*args, **kwargs):",
    "  for number in plt.get_fignums(): plt.figure(number).savefig('plot-' + str(number) + '.png')",
    " plt.show = capture",
    "except ImportError: pass",
    "filename = sys.argv[1]; sys.argv = [filename]",
    "runpy.run_path(filename, run_name='__main__')",
    "if 'matplotlib.pyplot' in sys.modules: capture()",
  ].join("\n"));
  const before = new Map<string, string>();
  for (const entry of await fs.readdir(runFolder)) {
    const stat = await fs.stat(path.join(runFolder, entry));
    if (stat.isFile()) before.set(entry, `${stat.size}:${stat.mtimeMs}`);
  }
  let child: ChildProcess | undefined;
  let finished = false;
  if (signal.aborted) throw new Error("Run cancelled");
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      const emit = (event: object) => { try { controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); } catch { /* client gone */ } };
      let count = 0, output = "", failure = "";
      const append = (type: string, chunk: Buffer) => {
        const text = chunk.toString("utf8");
        count += chunk.length;
        if (count > OUTPUT_LIMIT) { failure = "Output limit exceeded (1 MiB)."; if (child) stopProcess(child); return; }
        output += text;
        emit({ type, text });
      };
      const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|TEMP|TMP|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|UV_CACHE_DIR)$/i.test(key)));
      const launched = spawn("uv", ["run", "--project", process.cwd(), "python", path.join(runFolder, "_runner_bootstrap.py"), path.join(runFolder, filename)], {
        cwd: runFolder, shell: false, windowsHide: true, detached: process.platform !== "win32",
        env: { ...env, NODE_ENV: "development", PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8", MPLBACKEND: "Agg" },
        stdio: ["ignore", "pipe", "pipe"],
      });
      child = launched;
      const timeout = setTimeout(() => { failure = "Execution timed out after 60 seconds."; if (child) stopProcess(child); }, RUN_TIMEOUT);
      const abort = () => { failure = "Run cancelled."; if (child) stopProcess(child); };
      signal.addEventListener("abort", abort, { once: true });
      launched.stdout?.on("data", (chunk: Buffer) => append("stdout", chunk));
      launched.stderr?.on("data", (chunk: Buffer) => append("stderr", chunk));
      launched.on("error", (error) => { failure = error.message; });
      launched.on("close", async (exitCode) => {
        clearTimeout(timeout); signal.removeEventListener("abort", abort); running.delete(code); finished = true;
        try {
          await fs.writeFile(path.join(runFolder, "console.txt"), output + (failure ? `\n${failure}\n` : ""));
          const artifacts: RunnerFile[] = [];
          for (const name of await fs.readdir(runFolder)) {
            const ext = path.extname(name).toLowerCase();
            if (!TYPES[ext]) continue;
            const target = path.join(runFolder, name), stat = await fs.lstat(target);
            if (!stat.isFile() || stat.isSymbolicLink() || stat.size > FILE_LIMIT || !isInside(runFolder, await fs.realpath(target))) continue;
            if (before.get(name) === `${stat.size}:${stat.mtimeMs}`) continue;
            artifacts.push({ name, type: TYPES[ext], url: `/api/labs/${code}/files/${runId}/${encodeURIComponent(name)}` });
          }
          if (failure) emit({ type: "stderr", text: `\n${failure}\n` });
          emit({ type: "done", exitCode, success: exitCode === 0 && !failure, artifacts });
        } catch (error) { emit({ type: "stderr", text: String(error) }); emit({ type: "done", exitCode: 1, success: false, artifacts: [] }); }
        try { controller.close(); } catch { /* disconnected */ }
      });
    },
    cancel() { if (!finished && child) stopProcess(child); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) { running.delete(code); throw error; }
}

export async function readArtifact(code: string, run: string, parts: string[]) {
  if (!/^[a-f\d-]{36}$/.test(run) || parts.length !== 1 || !/^[a-zA-Z0-9][a-zA-Z0-9_. -]*$/.test(parts[0])) throw new Error("Invalid output path");
  const folder = await labFolder(code), runRoot = path.join(folder, ".runs", run);
  const rootReal = await fs.realpath(runRoot);
  if (!isInside(folder, rootReal)) throw new Error("Invalid output path");
  const target = path.join(runRoot, parts[0]), real = await fs.realpath(target), stat = await fs.lstat(target);
  const type = TYPES[path.extname(target).toLowerCase()];
  if (!type || !stat.isFile() || stat.isSymbolicLink() || stat.size > FILE_LIMIT || !isInside(rootReal, real)) throw new Error("Output unavailable");
  return new Response(new Uint8Array(await fs.readFile(real)), { headers: { "Content-Type": type, "Content-Disposition": `${type.startsWith("image/") || type.startsWith("audio/") ? "inline" : "attachment"}; filename="${parts[0]}"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
}
