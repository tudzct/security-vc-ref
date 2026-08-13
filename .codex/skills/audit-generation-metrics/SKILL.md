---
name: audit-generation-metrics
description: Audit every initial or repair generation run, including one-point atomic OWASP Top 10:2025 A01/A02/A03 security totals and first-pass met, unmet and not-evaluable requirements by category, plus model, time, token, manual, UI, flow and complexity metadata. Use immediately after source generation and every repair; do not generate test cases or business-correctness metrics.
---

# Audit Generation Metrics

Read `PROJECT_CONTEXT.md`, `docs/00-context/CONNECTED-SOURCES.md`, the approved use case, parent prompt, security resource, current code/diff and `references/metric-rubric.md`. For a repair audit, also read `.codex/skills/bug-fixing-sub-prompt/references/repair-contract.md`. Use the Google Drive plugin to verify referenced business/API requirements and the Figma plugin to inspect the exact design source for UI accuracy. Use `templates/experiment-run.template.md` as output.

## Audit an initial generation

1. Before generation, record the researcher-selected label, requested model ID, reasoning effort/mode, replicate index, run order, input-bundle revision and audit protocol (`fixed`, `matched` or `cross`). Normalize `Sol Light` as model `gpt-5.6-sol` with effort `low`; do not treat `Light` as a separate model ID.
2. After generation, capture effective model ID, snapshot/version, effective reasoning effort and Codex client version from runtime telemetry when exposed. Keep unknown values `null` with a reason; never infer them from the label.
3. Record the audit model separately from the generation model, even when they are the same. Record each repair iteration's model configuration as well. Flag requested/effective mismatches.
4. Record start/end timestamps from the generation runner. Never estimate elapsed time after the fact.
5. Record token usage from model/tool telemetry. Use `null` with a reason if unavailable; never infer tokens from characters or words.
6. Score UI accuracy and flow accuracy as supporting metadata only. Mark N/A when the UC has no UI or executable flow evidence.
7. Score UC complexity before observing outcome where possible. Capture three manual estimates independently; do not average estimates that have not been supplied by experts.
8. Read `docs/00-context/OWASP-2025-SECURITY-SCORING.md`. Freeze/use the approved Prompt E list; each SR is one point. Do not add requirements after seeing the generated result.
9. Audit all acceptance criteria of every SR using source/configuration/lockfile/build/runtime/SCA evidence and assign exactly one first-pass status: `met`, `unmet` or `not_evaluable`. Partial implementation is `unmet`; never award fractional points.
10. Calculate A01, A02, A03 and overall `total_points`, `met`, `unmet`, `not_evaluable`, and `coverage_percent`. `unmet` is the number of omitted security requirements after first generation. Preserve a row-level evidence matrix in the report. Do not calculate business correctness.

## Audit a repair sub-prompt

Append exactly one `repairs[]` entry per `$bug-fixing-sub-prompt` invocation. Record repair ID/path, category, trigger, error fingerprint, executing model configuration, duration/tokens, affected IDs, revisions, files, before/after evidence and status. Increment the all-sub-prompt count for every category. Increment the security-repair subset only when category `security` directly repairs at least one frozen SR. Technical/UI/flow repairs still contribute to all-repair and whole-UC time/token totals. Update current SR status without overwriting first-pass counts or the frozen denominator.

Write `docs/05-experiments/<UC-ID>/<run-id>.json` and `.md`. Run `scripts/calculate_metrics.py <json>` to verify arithmetic and derived fields. Do not create or run tests/test cases. Missing telemetry must remain explicit.
