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
  "timing_method": "system_timestamp_delta",
  "timing_wall_clock": {
    "started_at": "2026-08-14T10:48:11.102+07:00",
    "started_epoch_ms": 1786679291102,
    "ended_at": "2026-08-14T10:48:32.687+07:00",
    "ended_epoch_ms": 1786679312687
  },
  "timing_provenance": {
    "start": { "uc_id": "UC-001", "run_id": "UC-001-Terra-MEDIUM-R1", "phase": "repair-001", "event": "start", "source_revision": "revision or hash before repair", "at": "2026-08-14T10:48:11.102+07:00", "epoch_ms": 1786679291102 },
    "end": { "uc_id": "UC-001", "run_id": "UC-001-Terra-MEDIUM-R1", "phase": "repair-001", "event": "end", "source_revision": "revision or hash after repair", "at": "2026-08-14T10:48:32.687+07:00", "epoch_ms": 1786679312687 }
  },
  "duration_seconds": 21.585,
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

Measure every sub-prompt with a separate automatic system timestamp pair bound to the current UC ID, run ID, repair ID and before/after source revision. Capture timezone-qualified ISO-8601 plus Unix epoch milliseconds immediately before executing the repair and again after correction plus permitted evidence collection, before appending the audit. Derive `duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000`. Reject missing endpoints or identity, negative duration or an ISO/epoch mismatch over one second. `status` is `resolved`, `unresolved` or `blocked`.

## Categories and triggers

- `technical`: syntax, type-check, compile, lint, startup, dependency/build integration or other execution-enabling defect.
- `security`: directly repairs a frozen, non-excluded SR whose current status is `unmet` or `not_evaluable`/`insufficient_evidence`; `requirement_ids` must contain at least one `SR-` ID. Apply the SR's preferred mitigation or a listed MITRE alternative, or make an existing control inspectable. Never invent a scoped behavior for a `not_applicable` SR; ask the researcher whether to exclude it as `scoped_behavior_absent`.
- `ui`: inspected design/accessibility mismatch without a direct SR repair objective.
- `flow`: approved functional-flow mismatch without a direct SR repair objective.

Allowed triggers are `syntax`, `compile`, `lint`, `runtime`, `sca`, `security_review`, `ui_review` and `flow_review`.

If one defect spans categories, select the category of the stated repair objective and list all affected IDs. Do not duplicate one invocation as multiple repair entries.

## Audit invariants

- Persist first-pass audit before `repair-001`.
- Freeze `first_pass_security` before `repair-001`; later audits update only the current/final `security` results. The first-pass source revision, evidence-backed per-SR assessments and `met`/`unmet`/`not_evaluable` counts remain unchanged.
- The UPPER BOUND is 10 total repair invocations per run, including technical, security, UI and flow. Do not create an eleventh repair artifact or execute an eleventh repair; report remaining defects as unresolved. Remaining security SRs are reported in the completed run (scoring rules v2); a technical/runtime blocker still keeps the run non-terminal.
- The generation run ends only after repair evidence is reflected in the affected source-based SR assessments and the final source hash is frozen.
- Append current status and evidence; never rescore history.
- Count every repair entry in total sub-prompts, time and tokens.
- Preserve each repair's own raw endpoint pairs and duration; aggregate durations are derived and never replace per-repair values.
- Count only category `security` in the security-repair subset.
