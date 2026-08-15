---
name: audit-generation-metrics
description: Record generation and repair telemetry plus model, time, token, manual, UI, flow and complexity metadata independently of Semgrep/ZAP. Use after source generation and every repair; do not consume security-tool findings or generate functional test cases/business-correctness metrics.
---

# Audit Generation Metrics

Read `PROJECT_CONTEXT.md`, `docs/00-context/CONNECTED-SOURCES.md`, the approved use case, parent prompt, security resource, current code/diff and `references/metric-rubric.md`. For a repair audit, also read `.codex/skills/bug-fixing-sub-prompt/references/repair-contract.md`. Use the Google Drive plugin to verify referenced business/API requirements and the Figma plugin to inspect the exact design source for UI accuracy. Use `templates/experiment-run.template.md` as output.

## Record generation and repair evidence

1. Before generation, require a valid Confirmed unified experiment configuration plus `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/model-selection.md` created through `docs/00-context/MODEL-SELECTION-GATE.md`. Record configuration ID/checksum, run ID, researcher-selected label, exact requested model ID, reasoning effort/mode, replicate index, run order, input-bundle revision and audit protocol (`fixed`, `matched` or `cross`). Reject mismatches and missing, `null`, `unknown`, `not-requested`, defaulted or inferred requested fields.
2. Before generation, capture the exact output of `codex --version` as `codex_client.pre_generation_version`. After generation, capture effective model ID, snapshot/version and effective reasoning effort only from runtime telemetry when exposed. Keep unknown values `null` with a reason; never infer them from the label or client version.
3. Record the audit model separately from the generation model, even when they are the same. Record each repair iteration's model configuration as well. Flag requested/effective mismatches.
4. Require `timing_method: system_timestamp_delta` and endpoints emitted by `scripts/capture_timestamp.py`: start immediately before the first source mutation and end immediately after first-pass source generation, before build/audit/repair. Derive `duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000`. Validate that ISO and epoch values describe the same instants within one second and reject negative duration. Never type, estimate or backfill endpoints.
5. Record token usage from model/tool runner telemetry. Use `null` with a reason if unavailable; never infer tokens from characters or words. Preserve requested, effective and observed-post-run data as distinct provenance classes; post-run observations do not backfill unavailable effective telemetry.
6. Score UI accuracy and flow accuracy as supporting metadata only. Mark N/A when the UC has no UI or executable flow evidence.
   For generated FE/BE, enumerate every immutable-UC trigger, transition, backend decision, success postcondition and exception checkpoint. Do not mark a route as satisfying a trigger when the UC requires a visible control on another page. When a UC checkpoint has no Figma component/frame, audit the AI's smallest token-consistent visual inference rather than requiring a UI-mapping approval; require researcher QA only for a material behavioral, authorization, API or schema conflict. Before terminal finalization, require post-generation Docker evidence built from current source for all evaluable checkpoints; an unapplied migration, missing runtime account/precondition or stale image must remain a blocker rather than receiving assumed flow credit. Every post-generation correction is a separately timed/counted repair sub-prompt.
7. Score UC complexity before observing outcome where possible. Capture three manual estimates independently; do not average estimates that have not been supplied by experts.
8. Read `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, the persisted selection artifact and `docs/00-context/OWASP-2025-SECURITY-SCORING.md`. Verify the active A01/A02 selection mode, IDs and totals match Prompt E; each SR is one point. Reject A03 for new runs. Do not add requirements after seeing the generated result.
9. Use source/configuration/build/runtime review to identify evidenced repair candidates and record Prompt E traceability without consuming Semgrep/ZAP policies or findings.
10. Finalize generation/repair metrics when the repair loop terminates and record the frozen final source hash. Do not wait for, embed, or calculate results from the independent security-tool evaluator.

## Audit a repair sub-prompt

Append exactly one `repairs[]` entry per `$bug-fixing-sub-prompt` invocation. Record repair ID/path, category, trigger, error fingerprint, executing model configuration, its dedicated system timestamp endpoint pairs/duration, tokens, affected IDs, revisions, files, before/after evidence and status. Never report only an aggregate repair duration. Repair entries do not publish security-tool verdicts; evaluator results are separate artifacts.

Write `docs/05-experiments/<UC-ID>/<run-id>.json` and `.md` when generation/repair terminates. Run `scripts/calculate_metrics.py <json>` to verify generation telemetry arithmetic. Independent evaluator results remain under `docs/03-audit/security-tools/` and are not required to finalize this report. Do not create or run functional tests/test cases. Missing telemetry must remain explicit.

The `.md` artifact must fully instantiate every section and field in `templates/experiment-run.template.md`; a concise summary is not a valid substitute. Mirror all validated JSON values, retain unavailable fields with explicit reasons, include the complete repair table and evidence/provenance sections, and treat Markdown completeness as part of audit finalization.
