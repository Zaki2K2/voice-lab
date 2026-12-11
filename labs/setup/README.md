# Lab setup: uv, tools and secrets

Workbook pp. 3; Session 6.

## Course task

Set up voice-lab, pass all five tool checks, confirm git check-ignore names .env.

## Run locally

From this folder:

```powershell
uv run python tool_checks.py
```

The printed workbook scripts retain their code; NEW(text) helper scripts identify added execution/measurement tooling in their opening comments. See NOTES.md for extraction repairs.

## Expected output

Steps + commands

## Your run

See `output/console.txt`, `output/executions.json` and `output/run.json` for actual captured output, exit codes, comparisons and artifact paths.

## Limitations

- sngrep has no native Windows build; use WSL (workbook p.40).
