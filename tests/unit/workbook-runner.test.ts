import { describe, expect, it } from "vitest";
import path from "node:path";
import { isInside, runnerAllowed, runnerEnvironment, safeLabCode, safeScriptName } from "@/features/workbook/runner-security";

const env = { NODE_ENV: "development", VOICE_LAB_INGRESS_SECRET: "test-secret" } as NodeJS.ProcessEnv;
function request(url = "http://localhost:3000/api/labs/a03/run", headers: Record<string, string> = {}, method = "POST") {
  return new Request(url, { method, headers: { "x-voice-lab-ingress": "test-secret", origin: "http://localhost:3000", ...headers } });
}
describe("local runner security", () => {
  it("preserves Windows tool discovery paths while removing application secrets", () => {
    expect(runnerEnvironment({ Path: "tools", ProgramFiles: "programs", "ProgramFiles(x86)": "programs32", ProgramW6432: "programs64", SYSTEMROOT: "windows", TELNYX_API_KEY: "secret", VOICE_LAB_INGRESS_SECRET: "secret" })).toEqual({ Path: "tools", ProgramFiles: "programs", "ProgramFiles(x86)": "programs32", ProgramW6432: "programs64", SYSTEMROOT: "windows" });
  });
  it("requires authenticated loopback ingress even when host is localhost", () => {
    expect(runnerAllowed(request(), env)).toBe(true);
    expect(runnerAllowed(request(undefined, { "x-voice-lab-ingress": "" }), env)).toBe(false);
    expect(runnerAllowed(request(undefined, { "x-voice-lab-ingress": "é".repeat(11) }), env)).toBe(false);
    expect(runnerAllowed(request(), { NODE_ENV: "development" })).toBe(false);
    expect(runnerAllowed(request(), { ...env, NODE_ENV: "production" })).toBe(false);
  });
  it("refuses non-local hosts, cross-origin requests and DNS rebinding", () => {
    expect(runnerAllowed(request("http://192.168.1.2:3000/api/labs/a03/run"), env)).toBe(false);
    expect(runnerAllowed(request("http://localhost.attacker.test:3000/api/labs/a03/run"), env)).toBe(false);
    expect(runnerAllowed(request(undefined, { origin: "https://attacker.test" }), env)).toBe(false);
    expect(runnerAllowed(request(undefined, { host: "attacker.test" }), env)).toBe(false);
    expect(runnerAllowed(request(undefined, { "sec-fetch-site": "cross-site" }), env)).toBe(false);
    expect(runnerAllowed(new Request("http://localhost:3000/api/labs/a03/run", { method: "POST", headers: { "x-voice-lab-ingress": "test-secret" } }), env)).toBe(false);
  });
  it("does not authenticate caller-supplied forwarded peer headers", () => {
    expect(runnerAllowed(request(undefined, { "x-voice-lab-ingress": "", "x-forwarded-for": "127.0.0.1" }), env)).toBe(false);
  });
  it("rejects path traversal and shell-like filenames", () => {
    for (const code of ["../a03", "/tmp", "a03/../../", "a03;whoami"]) expect(safeLabCode(code)).toBe(false);
    for (const name of ["../evil.py", "evil.py;whoami", "/evil.py", "evil.exe", "evil.py\n"]) expect(safeScriptName(name)).toBe(false);
    expect(safeScriptName("sampling_lab.py")).toBe(true);
    expect(isInside(path.resolve("labs"), path.resolve("labs/a03/.runs/test"))).toBe(true);
    expect(isInside(path.resolve("labs"), path.resolve("labs-other/a03"))).toBe(false);
    expect(isInside(path.resolve("labs"), path.resolve("labs"))).toBe(false);
  });
});
