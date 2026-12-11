# Independent local-runner security review

Reviewer: general-purpose `content_guardian`, separately applying `.claude/agents/security-reviewer.md`. This agent did not implement the runner. Date: 2026-12-11.

## Iteration 1

Inspected `scripts/dev-local.mjs`, `features/workbook/runner-security.ts`, `runner-server.ts`, all `app/api/labs/` routes, the Web Worker, and runner security tests. Exercised the running custom development ingress on port 3200.

### Result

Zero blockers and zero majors. Two minor robustness findings were sent to the runner engineer and fixed during review:

- The 127.0.0.1 URL was refused despite localhost working because Next's internal URL host and incoming Host could differ. Guard now independently validates both remain loopback and checks Origin against the public Host origin. Rechecked GET: localhost and 127.0.0.1 both return 200/enabled.
- Timing-safe secret comparison originally tested JavaScript character lengths before comparing byte buffers. Non-ASCII forged headers could throw instead of returning false. Guard now compares buffer byte lengths and unit coverage was added.

### Tests and evidence

- Security unit suite: initial 4 tests passed; covers required ingress secret, production refusal, local-host allowlist, cross-origin requests, spoofed forwarded peer headers, traversal and shell-like filename rejection.
- Legitimate same-origin edited `wav_lab.py` containing only `print(123)` ran through HTTP with status 200, streamed real stdout `123`, completed successfully and produced a protected console artifact. Workbook original was not overwritten; edited code lives inside a UUID `.runs` directory.
- Cross-origin POST, missing-Origin POST, foreign Host, and caller-forged ingress/forwarded-peer headers: 403.
- Script `../evil.py`: 400. Unknown original script name: 400. Learner input `../.env`: 400.
- Invalid artifact UUID/path: 404.
- JSON request exceeding 512 KiB: 413.
- Edited script producing more than 1 MiB stdout: stream reported `Output limit exceeded (1 MiB).`, process ended with exit code 1 and success false. Total NDJSON response was 1,049,290 characters including event framing, not an unbounded log.
- Edited script sleeping 90 seconds: stream reported `Execution timed out after 60 seconds.`, process ended with exit code 1 and success false. Response completed in approximately 63.9 seconds including setup/termination overhead.

### Controls confirmed in source

- Development ingress binds to 127.0.0.1, checks the actual socket peer, strips caller-supplied ingress credentials and supplies a fresh per-boot random credential only for loopback peers. Forwarded IP headers are not authentication.
- API execution and artifact routes require authenticated ingress, reject production, validate localhost hosts and same-origin requests. Plain `next dev` without the custom ingress leaves the runner off.
- Script/lab names are allowlisted. Realpath containment and symlink checks keep runner-created files within the chosen `labs/<code>/.runs/` directory. Hidden inputs, output directories, caches and symlinks are excluded from copying. Only existing lab Python files may be edited through the API.
- Spawn uses argument arrays with `shell: false`. Execution has a 60-second timer, 1 MiB console cap, concurrent-run cap and process-tree termination on Windows; no shell command interpolation.
- Artifacts are restricted to PNG/WAV/pcap/txt, bounded to 64 MiB each, realpath checked, sent with no-sniff and sandbox CSP. Text is rendered through React text content rather than HTML interpretation.
- Process environment is allowlisted so application ingress credentials and general service secrets are not inherited by learner Python.
- Windows discovery variables `ProgramFiles`, `ProgramFiles(x86)` and `ProgramW6432` are explicitly preserved so Scapy can locate installed tools. These are OS installation paths; application credentials remain excluded. A regression unit test checks both preservation and secret removal.

### Remaining minor

The input-copy cancellation timing issue was fixed: `signal.aborted` is checked again after asynchronous input preparation and before stream creation/spawn. No security minor remains from this review.

The local runner intentionally executes owner-edited Python with the owner's filesystem and network permissions. It is not an OS sandbox. This limitation is shown in the UI; locality/origin controls prevent remote web pages from invoking it, while code trust remains the owner's responsibility.

### Follow-up regression check

The unit-suite rerun after the Host-origin robustness change caught a rejection of synthetic Requests without a Host header (1/4 tests failed). The live localhost/127.0.0.1 HTTP checks passed. The engineer repaired the fallback to use `new URL(url.origin)`. Independent rerun at 19:06:28: all 4 security tests passed, including the added non-ASCII rejection assertion. Final security acceptance: zero blockers/majors; the input-copy cancellation timing issue above remains minor.

### Final environment delta review

Independently reviewed extraction of `runnerEnvironment` and the explicit addition of Windows installation-path variables `ProgramFiles`, `ProgramFiles(x86)`, and `ProgramW6432`. The helper uses a case-insensitive anchored name allowlist; no wildcard credential variables were introduced. Runner execution consumes this filtered environment and adds only fixed development/Python plotting settings. The added test proves Windows tool paths survive while fixture `TELNYX_API_KEY` and `VOICE_LAB_INGRESS_SECRET` are removed. Independent targeted rerun at 19:19:15: **5/5 tests pass**. This delta does not weaken ingress, production, path, shell, timeout or output controls. Final security acceptance: **zero blockers, zero majors, zero remaining minors**.
