# Metric rubric

## Model configuration

Treat model choice as an independent variable. Before each run record requested label, exact model ID, reasoning effort/mode, replicate index, run order and common input-bundle revision. After the run record effective model ID/snapshot and client version from telemetry. `Sol Light` means `gpt-5.6-sol` with `low` effort, not a separate model. Record generation, audit and each repair model independently. Start every compared variant from the same approved prompt and clean source baseline.

## Atomic security requirements

Read `docs/00-context/OWASP-2025-SECURITY-SCORING.md`. The experiment covers only A01:2025, A02:2025 and A03:2025. The approved pre-generation SR list is the frozen denominator.

- Each selected SR is one point; no weights or partial points.
- Met: all criteria and evidence satisfy the SR.
- Unmet: missing, partial or contradictory implementation. This is an omitted security requirement.
- Not evaluable: insufficient evidence. Keep separate; never convert it to met/unmet.
- Report per-category and overall totals and retain the immutable first-pass matrix after repairs.

## UI accuracy

Use weighted inspected UI checkpoints: visible elements 20%, hierarchy/layout 25%, spacing/dimensions 15%, typography/colors/assets 15%, interaction states 15%, responsive behavior 10%. Score each checkpoint 0 (wrong/missing), 0.5 (partial) or 1 (matches); report weighted percentage and evidence. Use N/A without a referenced design.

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

Use monotonic runner timing where available and store seconds. Tokens must come from telemetry with input/output separated. Whole-UC tokens equal initial plus every sub-prompt. Obtain three expert estimates independently in minutes with assumptions; report median as primary and mean only as supplementary.
