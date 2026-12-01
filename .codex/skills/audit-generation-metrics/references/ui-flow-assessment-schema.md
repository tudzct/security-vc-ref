# UI and flow assessment schema (v2)

Every new canonical run sets `ui_flow_metrics_version: 2`. The top-level `ui_accuracy_percent` and `flow_accuracy_percent` are calculator outputs, never observations typed by the auditor.

## UI

Use `ui_flow_assessment.ui.status: scored` when a frozen referenced design exists. Record:

- `reference_design.dataset_id`, `integrity_status: passed`, and all relevant `node_ids`;
- non-empty `runtime_captures` with an inspectable locator and observation;
- `structural_coverage_percent: 100`. The sole run-scoped exception is `UC-001-LUNA-MEDIUM-R1`, recorded in `docs/02-construction/implementation/UC-001/runs/UC-001-LUNA-MEDIUM-R1/ui-completion-decision.json`: retain `null` rather than claiming full coverage, name the missing groups, and require the calculator's exact run/source/dataset/score checks. Do not apply this exception to another run;
- exactly six `weighted_checkpoints`: `visible_elements` (20), `hierarchy_layout` (25), `spacing_dimensions` (15), `typography_colors_assets` (15), `interaction_states` (15), and `responsive_behavior` (10). Each row has the exact `weight_percent`, a `score_percent` from 0–100, and non-empty evidence;
- `perceptual_similarity` with `target: 0.9` and either a 0–1 `score` or a truthful `unavailable_reason`.

Use `status: not_applicable` only with `not_applicable_reason: no_referenced_design`. Missing browser control, runtime access, account/precondition, screenshot, deterministic rendering, or comparison tooling never makes UI N/A. Those limitations block completion; only perceptual similarity may be unavailable when the weighted visual inspection is still fully evidenced.

## Flow

Use `ui_flow_assessment.flow.status: scored` when an executable UC flow exists. Record one `checkpoints[]` row for every approved trigger, client transition, request, backend decision, persistence effect, response, UI result, and exception. Each row contains:

- unique non-empty `id`;
- `status: satisfied`, `unsatisfied`, or `not_evaluable`;
- non-empty evidence with an inspectable locator and observation;
- `not_evaluable_reason` only when the status is `not_evaluable`.

The calculator derives satisfied/evaluable/non-evaluable counts and `satisfied / evaluable * 100`; at least one checkpoint must be evaluable. Use `status: not_applicable` only with `not_applicable_reason: no_executable_flow`. Missing runtime prerequisites or evidence blocks completion rather than producing N/A.

## Completion binding

Set `ui_flow_assessment.source_revision` to the same complete `sha256:...` value as `security.source_revision`. A v2 run cannot be `complete` while either assessment remains `pending`, has invalid N/A reasoning, lacks evidence, or targets a different revision. Persist with `calculate_metrics.py --write`, then verify without mutation with `calculate_metrics.py --check`.
