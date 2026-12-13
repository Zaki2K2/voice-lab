/* A fresh worker and Python filesystem for each run; terminated by the UI at 60 s. */
import { loadPyodide } from "/vendor/pyodide/pyodide.mjs";
self.onmessage = async ({ data }) => {
  let count = 0;
  const send = (type, text) => {
    count += text.length;
    if (count > 1024 * 1024) throw new Error("Output limit exceeded (1 MiB).");
    self.postMessage({ type, text });
  };
  try {
    const baseURL = new URL("/vendor/pyodide/", self.location.origin).href;
    const python = await loadPyodide({ indexURL: baseURL, packageBaseUrl: baseURL });
    python.setStdout({ batched: (text) => send("stdout", `${text}\n`) });
    python.setStderr({ batched: (text) => send("stderr", `${text}\n`) });
    python.FS.mkdir("/workbook"); python.FS.chdir("/workbook");
    const inputs = { a03: ["test.wav"], a05: ["test_call.wav"], a16: ["raw.txt"], a17: ["answer.txt"] };
    for (const name of inputs[data.code] || []) {
      if (Object.hasOwn(data.files, name)) continue;
      const response = await fetch(`/lab-results/${data.code}/${name}`);
      if (!response.ok) throw new Error(`Lab input unavailable: ${name}`);
      python.FS.writeFile(name, new Uint8Array(await response.arrayBuffer()));
    }
    for (const [name, content] of Object.entries(data.files)) python.FS.writeFile(name, content);
    const originalFiles = new Map();
    for (const name of python.FS.readdir("/workbook")) {
      if (name !== "." && name !== "..") originalFiles.set(name, python.FS.readFile(name));
    }
    // Only load imports for the selected script; sibling file tabs may require
    // local tools even when this particular file is browser-compatible.
    const visited = new Set();
    function importedCode(filename) {
      if (visited.has(filename)) return "";
      visited.add(filename);
      const source = data.files[filename] || "";
      let joined = source;
      for (const match of source.matchAll(/(?:^|\n)\s*(?:from|import)\s+([a-zA-Z_]\w*)/g)) {
        const local = `${match[1]}.py`;
        if (Object.hasOwn(data.files, local)) joined += `\n${importedCode(local)}`;
      }
      return joined;
    }
    await python.loadPackagesFromImports(importedCode(data.filename));
    await python.runPythonAsync("import os\nos.environ['MPLBACKEND'] = 'Agg'");
    python.globals.set("_workbook_filename", data.filename);
    await python.runPythonAsync("import runpy, sys\nsys.argv = [_workbook_filename]\n_workbook_result = runpy.run_path(_workbook_filename, run_name='__main__')\nif 'workbook_task' in _workbook_result:\n await _workbook_result['workbook_task']");
    await python.runPythonAsync("import sys\nif 'matplotlib.pyplot' in sys.modules:\n import matplotlib.pyplot as plt\n for n in plt.get_fignums():\n  plt.figure(n).savefig('plot-' + str(n) + '.png')\n plt.close('all')");
    const artifacts = [];
    const types = { png: "image/png", wav: "audio/wav", pcap: "application/vnd.tcpdump.pcap", txt: "text/plain" };
    for (const name of python.FS.readdir("/workbook")) {
      const type = types[name.split(".").pop()];
      if (!type) continue;
      const bytes = python.FS.readFile(name);
      const original = originalFiles.get(name);
      if (original && original.length === bytes.length && original.every((value, index) => value === bytes[index])) continue;
      artifacts.push({ name, type, bytes });
    }
    self.postMessage({ type: "done", success: true, exitCode: 0, artifacts });
  } catch (error) {
    self.postMessage({ type: "stderr", text: `${error}\n` });
    self.postMessage({ type: "done", success: false, exitCode: 1, artifacts: [] });
  }
};
