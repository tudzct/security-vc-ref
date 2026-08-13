# Repair artifact and metric contract

## Required repair record

```json
{
  "repair_id": "repair-001",
  "sub_prompt_path": "docs/02-construction/implementation/UC-001/sub-prompts/repair-001.md",
  "category": "technical",
  "trigger": "compile",
  "error_fingerprint": "stable normalized error identifier",
  "requirement_ids": [],
  "source_revision_before": "revision or hash",
  "source_revision_after": "revision or hash",
  "timing_monotonic": {
    "start": null,
    "end": null
  },
  "duration_seconds": null,
  "duration_unavailable_reason": null,
  "total_tokens": null,
  "model": {
    "requested_model_id": "exact model ID",
    "requested_reasoning_effort": "low",
    "requested_reasoning_mode": "standard",
    "effective_model_id": null,
    "effective_snapshot": null
  },
  "files_changed": [],
  "evidence_before": "exact observation or artifact path",
  "evidence_after": "exact observation or artifact path",
  "status": "resolved"
}
```

Measure every sub-prompt with a separate same-runner monotonic start/end pair. Start immediately before executing that repair sub-prompt and stop after its correction plus permitted evidence collection, before appending the audit. Derive `duration_seconds = end - start`. Use `null` plus `duration_unavailable_reason` only when the runner cannot expose monotonic readings. `status` is `resolved`, `unresolved` or `blocked`.

## Categories and triggers

- `technical`: syntax, type-check, compile, lint, startup, dependency/build integration or other execution-enabling defect.
- `security`: directly repairs frozen SR acceptance criteria; `requirement_ids` must contain at least one `SR-` ID.
- `ui`: inspected design/accessibility mismatch without a direct SR repair objective.
- `flow`: approved functional-flow mismatch without a direct SR repair objective.

Allowed triggers are `syntax`, `compile`, `lint`, `runtime`, `sca`, `security_review`, `ui_review` and `flow_review`.

If one defect spans categories, select the category of the stated repair objective and list all affected IDs. Do not duplicate one invocation as multiple repair entries.

## Audit invariants

- Persist first-pass audit before `repair-001`.
- Preserve first-pass `met`, `unmet` and `not_evaluable` values after every repair.
- Append current status and evidence; never rescore history.
- Count every repair entry in total sub-prompts, time and tokens.
- Preserve each repair's own duration; aggregate durations are derived and never replace per-repair values.
- Count only category `security` in the security-repair subset.
