---
name: render-experiment-report
description: Render a researcher-readable Markdown report deterministically from a finalized canonical experiment-run JSON. Use only when a researcher or reviewer explicitly asks to view, aggregate, export or prepare a completed run report; never use during generation, audit or repair finalization.
---

# Render experiment report

Read `docs/00-context/workflow/ARTIFACT-RETENTION-AND-CONTEXT.md`. Resolve exactly one finalized `docs/05-experiments/<UC-ID>/<RUN-ID>.json`; do not load source, prompts, Figma, Docker history or evaluator raw output unless the researcher separately requests interpretation.

Run:

```text
python3 .codex/skills/render-experiment-report/scripts/render_report.py <run.json> [--output <report.md>]
```

The script validates basic identity/status, records the source path and SHA-256, and renders every JSON field without inventing values. Markdown is a disposable view, not evidence or source of truth. Regenerate it after JSON changes; never reconcile edits from Markdown back into JSON.

For cross-run synthesis, render requested runs first, then analyze only the selected canonical fields. Clearly separate deterministic values from AI interpretation.
