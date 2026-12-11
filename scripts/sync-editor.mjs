import { cpSync, mkdirSync, readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
mkdirSync("public/vendor/monaco", { recursive: true });
cpSync("node_modules/monaco-editor/min/vs", "public/vendor/monaco/vs", { recursive: true });
const editorWorker = readdirSync("node_modules/monaco-editor/min/vs/assets").find((name) => /^editor\.worker\..*\.js$/.test(name));
if (!editorWorker) throw new Error("Monaco editor worker missing");
cpSync(`node_modules/monaco-editor/min/vs/assets/${editorWorker}`, "public/vendor/monaco/editor-worker.js");
mkdirSync("public/vendor/pyodide", { recursive: true });
for (const name of ["pyodide.js", "pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) cpSync(`node_modules/pyodide/${name}`, `public/vendor/pyodide/${name}`);
const { version } = JSON.parse(readFileSync("node_modules/pyodide/package.json", "utf8"));
const { packages } = JSON.parse(readFileSync("node_modules/pyodide/pyodide-lock.json", "utf8"));
const visited = new Set();
async function wheel(name) {
  if (visited.has(name)) return;
  visited.add(name);
  const spec = packages[name];
  if (!spec) throw new Error(`Missing Pyodide package: ${name}`);
  await Promise.all(spec.depends.map(wheel));
  const target = `public/vendor/pyodide/${spec.file_name}`;
  if (existsSync(target) && createHash("sha256").update(readFileSync(target)).digest("hex") === spec.sha256) return;
  const response = await fetch(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${spec.file_name}`);
  if (!response.ok) throw new Error(`Pyodide download failed: ${name} (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== spec.sha256) throw new Error(`Pyodide hash mismatch: ${name}`);
  writeFileSync(target, bytes);
}
await Promise.all([wheel("numpy"), wheel("matplotlib")]);
console.log("Local Monaco and Pyodide assets ready.");
