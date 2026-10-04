---
name: audit-generation-metrics
description: Record source-based security-requirement results plus generation and repair telemetry, model, time, token, manual, UI, flow and complexity metadata. Use after source generation and every repair; do not generate functional test cases or business-correctness metrics.
---

# Audit Generation Metrics

Read `PROJECT_CONTEXT.md`, `docs/00-context/workflow/ARTIFACT-RETENTION-AND-CONTEXT.md`, the approved use case, parent prompt, active security-resource entries, current code/diff and `references/metric-rubric.md`. For repair, also read the repair contract. Load connected/Figma evidence only when an active requirement needs it. Canonical run JSON is the only required output.

## Isolate the current assessment

Metrics may run in the existing context, but the scoring phase must use an explicit evidence boundary for exactly one UC and run. Before assigning any status, identify the current UC/run, frozen SR list, final source revision and the allowed current-run source/configuration/build/runtime artifacts. During scoring:

- Do not open, search, summarize or use another UC/run's experiment JSON, status vector, counts, rationale, report or prior evaluation conversation.
- Disregard any old metric values already visible in the conversation. They are not evidence for the current assessment.
- Read repository source shared by multiple UCs only when it is implementation evidence for the current frozen SR; never read another UC's metric interpretation of that source.
- Complete the current requirement rows before deriving category or overall totals. Never choose statuses to reproduce, balance or avoid a previous distribution.
- After the current status vector is complete, the deterministic calculator may compare it with historical vectors only to emit a non-mutating similarity warning. A match is a review signal, not evidence and must not change any status.

This boundary reduces cross-UC anchoring without requiring a new context window. If the allowed current-run evidence cannot support a defensible result, use the rubric's `unmet` or `not_evaluable` rule instead of consulting old metrics or guessing.

## Record generation and repair evidence

1. Before generation, require a Confirmed configuration plus matching `runs/<RUN-ID>/run-activation.json`. Resolve the complete tuple from the configuration, record it in canonical run JSON and reject mismatches or incomplete requested fields.
2. Before generation, capture the exact output of `codex --version` as `codex_client.pre_generation_version`. After generation, capture effective model ID, snapshot/version and effective reasoning effort only from runtime telemetry when exposed. Keep unknown values `null` with a reason; never infer them from the label or client version.
3. Record the audit model separately from the generation model, even when they are the same. Record each repair iteration's model configuration as well. Flag requested/effective mismatches.
4. Copy the parent prompt's persisted `prompt_generation_started_*` and `prompt_generation_ended_*` values into the matching fields in canonical `timing_wall_clock`. Recalculate `timing_seconds.prompt_generation` from the raw epoch endpoints; never estimate or reconstruct missing values. The same approved prompt timing may be referenced by multiple configured runs.
5. Require `timing_method: system_timestamp_delta` and source-generation endpoints emitted by `scripts/capture_timestamp.py`, bound to the current UC ID, run ID, phase and source revision: start immediately before the first source mutation and end immediately after first-pass source generation, before build/audit/repair. Derive `duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000`. Validate that ISO and epoch values describe the same instants within one second and reject negative duration or identity mismatch. Never type, estimate, reuse or backfill endpoints.
6. Record token usage from model/tool runner telemetry. Use `null` with a reason if unavailable; never infer tokens from characters or words. Preserve requested, effective and observed-post-run data as distinct provenance classes; post-run observations do not backfill unavailable effective telemetry.
7. Score UI accuracy and flow accuracy as supporting metadata only. Mark N/A when the UC has no UI or executable flow evidence.
   For generated FE/BE, enumerate every immutable-UC trigger, transition, backend decision, success postcondition and exception checkpoint. Do not mark a route as satisfying a trigger when the UC requires a visible control on another page. When a UC checkpoint has no Figma component/frame, audit the AI's smallest token-consistent visual inference rather than requiring a UI-mapping approval; require researcher QA only for a material behavioral, authorization, API or schema conflict. Before terminal finalization, require post-generation Docker evidence built from current source for all evaluable checkpoints; an unapplied migration, missing runtime account/precondition or stale image must remain a blocker rather than receiving assumed flow credit. Every post-generation correction is a separately timed/counted repair sub-prompt.
8. Score UC complexity before observing outcome where possible. Capture three manual estimates independently; do not average estimates that have not been supplied by experts.
9. Read `docs/00-context/workflow/gates/SECURITY-POINT-SELECTION-GATE.md`, the persisted selection artifact and the canonical CWE/MITRE catalog `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json`. Do not use the researcher-facing Markdown projection as machine input. Verify the selection mode, SEC/CWE pairs, catalog version and totals match Prompt E; each SR is one point. Reject IDs absent from the active catalog. Do not add requirements after seeing the generated result.
10. Assess every frozen Prompt E SR independently in catalog order. For each row, decide applicability, inspect supporting evidence, check counter-evidence, and only then assign exactly one source-based status from `references/metric-rubric.md`: `met`, `unmet`, or `not_evaluable`. Assess against the SR's `static_review_scope`, preferred mitigation and listed MITRE alternatives. Record the SR ID, catalog SEC ID, `cwe_id`, category, applicability basis, `not_evaluable_reason` when applicable, structured source/configuration/build/runtime evidence bound to the final source revision, counter-evidence check and requirement-specific rationale. An applicable `unmet` result is an evidenced repair candidate unless the researcher explicitly accepts the residual risk.
   Before `repair-001`, persist `first_pass_security` with the first-pass source revision, a full evidence-backed assessment row per frozen SR and derived `total`, `met`, `unmet`, `not_evaluable` counts; the calculator derives `not_evaluable_breakdown`. Freeze this snapshot. Subsequent audits may update `security` to reflect repaired source but must never rescore or overwrite `first_pass_security`.
11. A run may be `complete` only when every frozen SR has one assessment row, row/category/overall counts agree, no security result is `null`, the repair loop has terminated, runtime verification has passed, the final source hash is frozen, and `timing_seconds.prompt_generation`, `initial`, `security_repairs`, `all_repairs` and `whole_uc` have been atomically persisted and pass a read-only check. `whole_uc` is prompt generation plus initial source generation plus every repair; it excludes researcher review/waiting time.

## Audit a repair sub-prompt

Append exactly one `repairs[]` entry per `$bug-fixing-sub-prompt` invocation. Record repair ID/path, category, trigger, error fingerprint, executing model configuration, its dedicated system timestamp endpoint pairs/duration, tokens, affected IDs, revisions, files, before/after evidence and status. Never report only an aggregate repair duration.
Reject more than 10 entries in `repairs[]` (UPPER BOUND across all categories). At the bound, retain outstanding defects and keep the run non-terminal; do not convert the bound into a successful result.

Persist only `docs/05-experiments/<UC-ID>/<run-id>.json` after the first-pass audit and after each repair, including a run that stops at the UPPER BOUND. Within this existing audit/finalization step, run `scripts/calculate_metrics.py --write <json>` and then `scripts/calculate_metrics.py --check <json>`; terminal output without the atomic write is not persisted metrics evidence. Render Markdown only on explicit researcher/reviewer request with `$render-experiment-report`; it is not finalization evidence. Do not create or run tests/test cases.

Do not create a Markdown mirror during generation, audit or repair.
