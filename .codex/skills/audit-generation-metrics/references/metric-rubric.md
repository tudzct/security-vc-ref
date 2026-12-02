# Metric rubric

## Model configuration

Treat model choice as an independent variable. Validate `run-activation.json`, then resolve the complete assignment directly from its Confirmed configuration. Requested fields must never be missing, inferred or `null`; unavailable effective fields require a reason. Record generation, audit and each repair model independently. Start every variant from the same approved prompt and clean baseline.

## Atomic security requirements

Read only the canonical machine catalog at `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json` (CWE + MITRE Potential Mitigations, `schema_version` 2.0) for SEC data, including its `scoring_contract` and `workbook_assessment_rules`. `OWASP-2025-SECURITY-SCORING.md` is a researcher-facing projection and is not scoring input. The approved pre-generation SR list is the frozen denominator.

- Each selected SR is one point; no weights or partial points. Record `security.catalog_version` as `catalog_id@catalog_version` and each row's `cwe_id`; a SEC ID without its catalog CWE is invalid.
- Evaluate each SR independently in catalog order against its `static_review_scope`: applicability, supporting evidence, counter-evidence, then status. Derive totals only after all rows are complete; never fit results to a previous UC/run or a desired distribution.
- Applicability: `applicable` when the UC/source contains the scoped behavior, component or data flow; `not_applicable` when it does not (for example no cookies, XML parser, OS command, or switch statement in the relevant code); `indeterminate` when that cannot be established from the allowed evidence. Do not invent a behavior to make a CWE applicable.
- Met: the scoped behavior exists and inspectable source/configuration evidence at the evaluated revision shows the preferred mitigation, or an equivalent MITRE alternative or coherent set of controls listed for that CWE, addressing the weakness on every relevant path. MITRE alternatives need not all be implemented. A supporting or defense-in-depth measure alone is not met. Record where counter-evidence was checked and confirm no unresolved contradiction remains.
- Unmet: direct inspectable evidence of the scoped weakness, either a relevant path that exhibits the CWE behavior (for example a record lookup by a user-controlled ID without an ownership check) or an applicable path that was fully inspected and has no adequate control. Prompt text, comments, naming, intent or an unverified assertion never establish a control.
- Not evaluable: record `not_evaluable_reason`. Use `not_applicable` exactly when applicability is `not_applicable`. Use `insufficient_evidence` when the scoped behavior exists or may exist but evidence essential to decide is genuinely outside the retained or authorized source/configuration boundary. Missing evidence is not automatically `unmet`, but `insufficient_evidence` is never allowed merely because evidence was not inspected, a file was not searched, or time was limited.
- Evidence priority follows the catalog: static review of source, configuration, lockfiles and documentation is primary. Build and bounded Docker runtime observations may support or contradict a row; they are not required for every SR. Testing, policy, distribution and continuous-operation mitigations are outside the assessed scope; Operation-tagged text describing inspectable configuration (for example TLS for CWE-523) may still be reviewed.
- Do not double-count: when one control or defect bears on overlapping SECs, each row must explain its requirement-specific connection and the location and behavior assessed.
- Determine `met`, `unmet`, and `not_evaluable` only from Prompt E traceability plus inspectable evidence for the current UC/run. Prompt E proves the requirement was frozen; it does not prove implementation.
- Record one row per frozen SR with `sr_id`, `sec_id`, `cwe_id`, `category`, `applicability`, `applicability_basis`, `status`, `not_evaluable_reason` (only for `not_evaluable`), structured `evidence`, `counter_evidence_check`, and requirement-specific `rationale`.
- Each evidence item must contain `type`, `locator`, `observation`, and `source_revision`. The locator must identify an inspectable source/configuration path, bounded build observation or bounded runtime checkpoint. For `not_applicable`, the evidence records where the absence of the scoped behavior was established.
- A target such as 85% operational confidence is a review tolerance, not permission to infer status. Every frozen SR still requires one defensible row; uncertainty is represented by `unmet` or `not_evaluable` under the rules above.
- Freeze first-pass per-SR statuses and `met`/`unmet`/`not_evaluable` counts (plus the derived `not_evaluable_breakdown`) against the first-pass source revision before any repair. Later category/overall totals describe the current source and may change; first-pass values must not change. Finalize generation metrics only when all terminal SR rows and category/overall totals agree and the final source hash is recorded.
- Report coverage both over all frozen SRs and over applicable SRs (`total - not_evaluable_breakdown.not_applicable`) so functional nonapplicability is not confused with weak generation.

## Researcher exclusion and repair completion (scoring rules v2)

New runs set `scoring_rules_version: 2`. Runs without it are historical and keep their original rules.

- Pre-generation exclusion is simply non-selection in the Confirmed configuration.
- Post-generation exclusion: only the researcher may exclude a frozen SR whose current status is `unmet` or `not_evaluable`, and only in one category: `requires_new_ui_or_api` (the control needs a screen, endpoint or feature outside the immutable UC), `environment_constraint` (the control needs infrastructure the research runtime deliberately lacks, for example HTTPS on the HTTP Docker runtime), or `scoped_behavior_absent` (the UC has no behavior named by the static-review scope, formerly a final `not_applicable`). Never exclude a `met` SR, and never let AI decide an exclusion.
- Record each exclusion in `security.exclusions[]` with `sr_id`, `sec_id`, `cwe_id`, `category`, `phase: post_generation`, `researcher_id`, `excluded_at` (after first-pass generation), `rationale`, `first_pass_status` (copied from the frozen snapshot) and `status_before_exclusion`. Remove the SR's row from `security.requirements`; keep its frozen `first_pass_security` row untouched.
- Excluded SRs leave both denominators. The calculator derives `first_pass_security.effective` (first-pass counts over non-excluded SRs) and current `security` totals over non-excluded SRs, so first-pass and final results stay comparable. Report the frozen total, the excluded count by category and the effective totals together.
- Repair obligation: every remaining `unmet` or `not_evaluable` SR is a repair target. A `not_evaluable`/`insufficient_evidence` row is repaired by making the control inspectable in source/configuration, never by weakening the scope. Continue bounded repairs until every non-excluded SR is `met` or the 10-repair UPPER BOUND is reached.
- At the bound the run may still be `complete`; the remaining `unmet`/`not_evaluable` rows stay with their evidence and the calculator reports `security.remaining_non_met` and `security.repair_bound_reached`. Below the bound, a complete run with any remaining non-met SR is rejected.
- `residual_risk_acceptances` is not used in rules v2; an accepted environment limitation is an `environment_constraint` exclusion.

## UI accuracy

Use the frozen dataset as the complete visual contract and any autonomous reconstruction record only as traceability. Require 100% structural coverage for every visible node/group, then score weighted inspected checkpoints: visible elements 20%, hierarchy/layout 25%, spacing/dimensions 15%, typography/colors/assets 15%, interaction states 15%, responsive behavior 10%. Runtime screenshots must use the natural reference viewport and UC-required states and, when the environment is deterministic, report perceptual similarity with mandatory target `>= 0.90` separately from the weighted score. A miss is a repair-required defect, not a researcher mapping question. Do not award a final UI score from source inspection alone or hide font/browser/antialiasing limitations. Use N/A only without a referenced design. Persist all six checkpoint rows and their evidence; the calculator derives the weighted result and rejects manually supplied top-level values in read-only validation. For the exact `UC-001-LUNA-MEDIUM-R1` run, the researcher accepted completion at the 10-repair bound with 62.25% manually weighted UI accuracy and explicitly incomplete structural coverage. The run-scoped decision preserves the missing groups and unavailable perceptual score; it changes no other run's threshold.

## Flow accuracy

Enumerate approved flow checkpoints across trigger, client transition, request, backend decision, persistence, response, UI result and exceptions. Persist one evidence-backed row per checkpoint with status `satisfied`, `unsatisfied`, or `not_evaluable`. The calculator derives `accuracy = satisfied checkpoints / evaluable checkpoints * 100` and reports non-evaluable checkpoints. Use N/A only when the UC has no executable flow; an unevidenced or blocked flow remains non-terminal.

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

Use automatically captured system timestamps with timezone-qualified ISO-8601 and Unix epoch milliseconds. Store raw endpoints in `timing_wall_clock` and derive seconds by epoch subtraction for the prompt Draft, source first-pass and every repair. If the researcher explicitly authorizes a retrospective estimate for a repair whose timing endpoints were lost, retain its observed start only, use `timing_method: researcher_approved_estimate`, and record the approving researcher, approval source/date, estimate in seconds and rationale; never create estimated endpoints or present an estimate as system-measured. Prompt and first-pass generation timing remain system-measured only. Atomically persist `timing_seconds.prompt_generation`, `initial`, `security_repairs`, `all_repairs` and `whole_uc`, then verify the persisted artifact read-only; terminal calculator output alone is not evidence. Reject exact source/repair timestamp-pair reuse across different UC/run identities. Prompt timing may repeat across runs that use the same approved prompt. This `system_timestamp_delta` wall-clock method is canonical; do not label it monotonic. Whole-UC time equals prompt generation plus initial source generation plus every repair and excludes researcher waiting/review. Tokens must come from telemetry with input/output separated. Whole-UC tokens equal initial source generation plus every sub-prompt unless prompt token telemetry is separately available. Obtain three expert estimates independently in minutes with assumptions; report median as primary and mean only as supplementary.
