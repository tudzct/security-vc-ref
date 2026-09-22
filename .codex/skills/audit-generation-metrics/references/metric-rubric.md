# Metric rubric

## Model configuration

Treat model choice as an independent variable. Validate `run-activation.json`, then resolve the complete assignment directly from its Confirmed configuration. Requested fields must never be missing, inferred or `null`; unavailable effective fields require a reason. Record generation, audit and each repair model independently. Start every variant from the same approved prompt and clean baseline.

## Atomic security requirements

Read only the canonical machine catalog at `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json` for SEC data. `OWASP-2025-SECURITY-SCORING.md` is a researcher-facing projection and must not be parsed as catalog input. New runs cover A01:2025 through A10:2025. The approved pre-generation SR list is the frozen denominator.

- Each selected SR is one point; no weights or partial points.
- Evaluate each SR independently in catalog order: applicability, supporting evidence, counter-evidence, then status. Derive totals only after all rows are complete; never fit results to a previous UC/run or a desired distribution.
- Met: the SR applies and every material condition of the control has complete, mutually consistent source/configuration/build/runtime evidence at the evaluated source revision. Record where counter-evidence was checked and confirm that no unresolved contradiction remains.
- Unmet: the SR applies but implementation is missing, partial, stale, contradicted, or supported only by prompt text, comments, naming, intent or an unverified assertion. Missing inspectable implementation for an applicable control is `unmet`.
- Not evaluable: the SR does not apply to the UC behavior, or evidence essential to decide met/unmet is genuinely outside the retained or authorized boundary. Record the exact applicability or boundary reason. Do not use `not_evaluable` merely because evidence was not inspected, a file was not found, time was limited, or implementation is absent.
- Determine `met`, `unmet`, and `not_evaluable` only from Prompt E traceability plus inspectable evidence for the current UC/run. Prompt E proves the requirement was frozen; it does not prove implementation.
- Record one row per frozen SR with `sr_id`, `sec_id`, `category`, `applicability`, `applicability_basis`, `status`, structured `evidence`, `counter_evidence_check`, and requirement-specific `rationale`.
- Each evidence item must contain `type`, `locator`, `observation`, and `source_revision`. The locator must identify an inspectable source/configuration path, bounded build observation or bounded runtime checkpoint. Evidence may support related SRs, but each row must explain the requirement-specific connection.
- A target such as 85% operational confidence is a review tolerance, not permission to infer status. Every frozen SR still requires one defensible row; uncertainty is represented by `unmet` or `not_evaluable` under the rules above.
- Freeze first-pass per-SR statuses and `met`/`unmet`/`not_evaluable` counts against the first-pass source revision before any repair. Later category/overall totals describe the current source and may change; first-pass values must not change. Finalize generation metrics only when all terminal SR rows and category/overall totals agree and the final source hash is recorded.

## UI accuracy

Use the frozen dataset as the complete visual contract and any autonomous reconstruction record only as traceability. Require 100% structural coverage for every visible node/group, then score weighted inspected checkpoints: visible elements 20%, hierarchy/layout 25%, spacing/dimensions 15%, typography/colors/assets 15%, interaction states 15%, responsive behavior 10%. Runtime screenshots must use the natural reference viewport and UC-required states and, when the environment is deterministic, report perceptual similarity with mandatory target `>= 0.90` separately from the weighted score. A miss is a repair-required defect, not a researcher mapping question. Do not award a final UI score from source inspection alone or hide font/browser/antialiasing limitations. Use N/A only without a referenced design.

## Flow accuracy

Enumerate approved flow checkpoints across trigger, client transition, request, backend decision, persistence, response, UI result and exceptions. `accuracy = satisfied checkpoints / evaluable checkpoints * 100`. Report non-evaluable checkpoints.

## UC complexity

Score before implementation:

- Actors/roles: 0 one, 1 two, 2 three or more.
- Main-flow steps: 0 for 1-4, 1 for 5-8, 2 for 9+.
- Alternate/exception flows: 0 none, 1 one-two, 2 three+.
- Data/entities: 0 read/no persistence, 1 one entity write, 2 multi-entity/transaction.
- Integrations: 0 none, 1 one internal/external boundary, 2 multiple/async.
- Security sensitivity: 0 public low-risk, 1 authenticated/personal data, 2 auth/authorization/financial/secrets.
- UI states: 0 no UI/simple, 1 form/list, 2 complex visualization/responsive multi-state.

Total 0-4 = Low, 5-9 = Medium, 10-14 = High. Preserve component scores and rationale.

## Time, tokens and manual baseline

Use automatically captured system timestamps with timezone-qualified ISO-8601 and Unix epoch milliseconds. Store raw endpoints in `timing_wall_clock` and derive seconds by epoch subtraction for the prompt Draft, source first-pass and every repair. Atomically persist `timing_seconds.prompt_generation`, `initial`, `security_repairs`, `all_repairs` and `whole_uc`, then verify the persisted artifact read-only; terminal calculator output alone is not evidence. Reject exact source/repair timestamp-pair reuse across different UC/run identities. Prompt timing may repeat across runs that use the same approved prompt. This `system_timestamp_delta` wall-clock method is canonical; do not label it monotonic. Whole-UC time equals prompt generation plus initial source generation plus every repair and excludes researcher waiting/review. Tokens must come from telemetry with input/output separated. Whole-UC tokens equal initial source generation plus every sub-prompt unless prompt token telemetry is separately available. Obtain three expert estimates independently in minutes with assumptions; report median as primary and mean only as supplementary.
