---
name: audit-generation-metrics
description: Record generation/repair telemetry, UI, flow and complexity metadata, then independently assess frozen security-resource requirements against final source. Use after generation and repairs; security assessment is read-only and must never influence source generation or trigger repair.
---

# Audit Generation Metrics — RQ3

Canonical run JSON remains the only required output. Do not create functional tests/test cases or business-correctness metrics.

## Phase 1 — generation and repair telemetry without security context

1. Require Confirmed configuration and matching run activation. Consume only the checksum-verified run-only projection produced by `$gen-source-code`'s `scripts/resolve_run_assignment.py`; do not open or print the raw configuration in phase 1.
2. Record `codex --version`, requested/effective/observed generation and repair model fields, automatic timestamps, tokens and unavailable reasons without inference. Record the audit model separately from the generation model, even when they are the same.
3. Copy the approved A-D coding prompt's persisted `prompt_generation_started_*` and `prompt_generation_ended_*` values into `timing_wall_clock`; the calculator derives `timing_seconds.prompt_generation` and includes it in `whole_uc`. Never estimate or reconstruct missing values.
4. Require `timing_method: system_timestamp_delta` and source-generation endpoints emitted by `scripts/capture_timestamp.py`, bound in `timing_provenance` to the current UC ID, run ID, phase and source revision: start immediately before the first source mutation and end immediately after first-pass source generation, before build/audit/repair. Every repair keeps its own bound endpoint pair. Never type, estimate, reuse or backfill endpoints.
5. Persist immutable first-pass timing/model/token/source-diff evidence before repair.
6. Record UI accuracy, flow accuracy, complexity, Docker runtime/build evidence and every free-form repair prompt.
7. Accept only `technical`, `ui` and `flow` repairs. Enforce at most 10 entries, `all_sub_prompt_count <= 10`, and `security_repair_sub_prompt_count = 0`.
8. During this phase do not read the security resource, catalog entries, SR IDs or security assessment. Do not classify an error or repair using security criteria.
9. If security resource content or selected SEC/SR details become visible in phase 1, stop before further source mutation and resume from the preserved source revision in a clean context.

## Phase 2 — isolated final-source security assessment

Run only after the repair loop is closed and no further source mutation will occur.

1. Enter this phase only after the repair loop is irreversibly closed and the candidate source hash is frozen. Then read the security-scope activation, exact frozen entries from `docs/02-construction/security-resources/<UC-ID>-security.json`, the canonical CWE/MITRE catalog `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json`, final source/diff and inspectable source/configuration/build/runtime evidence. Do not use the researcher-facing Markdown projection as machine input.
2. Verify the frozen SEC/CWE/SR list, catalog version and totals against the Confirmed configuration without adding requirements after seeing output.
3. Use an explicit evidence boundary for exactly this UC and run: do not open, search or use another UC/run's experiment JSON, status vector, counts or rationale, and disregard old metric values visible in the conversation. Complete every requirement row before deriving totals; never choose statuses to reproduce, balance or avoid a previous distribution. The calculator may compare the completed vector with historical runs only to emit a non-mutating warning.
4. Evaluate each frozen SR independently in catalog order against its `static_review_scope`, preferred mitigation and listed MITRE alternatives: applicability, supporting evidence, counter-evidence, then status. Assign exactly one `met`, `unmet` or `not_evaluable` result using `references/metric-rubric.md`; record `cwe_id`, applicability basis, `not_evaluable_reason` when applicable, structured evidence bound to the final source revision, counter-evidence check and requirement-specific rationale.
5. Apply the catalog `scoring_contract` exactly as the main experiment does, so RQ3 and the main experiment use the same scoring rules. There are no researcher exclusions in RQ3: the frozen denominator is kept.
6. Treat `unmet` and `not_evaluable` as measured RQ3 outcomes. They must not create a repair prompt, reopen the repair loop, mutate source or be sent back into generation context.
7. Require one row per frozen SR, consistent category/overall totals and `security.source_revision` equal to `final_source_hash` before `run_status: complete`.
8. Phase 2 must not invoke source-generation or repair skills, mutate `finalsource/`, or return security results to a phase-1 context.

## Finalization

Persist only `docs/05-experiments/<UC-ID>/<run-id>.json`. Run `scripts/calculate_metrics.py --write <json>` and then `scripts/calculate_metrics.py --check <json>` to atomically persist and verify arithmetic, timing (prompt generation, initial, repairs, whole UC), the 10-repair cap and zero security repairs; terminal output without the atomic write is not persisted metrics evidence. The calculator rejects `first_pass_security`, `security.exclusions` and any repair that references SR/SEC/CWE IDs. Preserve all existing non-security metrics: time, tokens, manual estimates, UI, flow, complexity, runtime and model provenance. Render Markdown only on explicit request with `$render-experiment-report`.
