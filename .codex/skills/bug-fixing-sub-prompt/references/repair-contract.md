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
  "raw_duration_seconds": 21.585,
  "excluded_wait_intervals": [],
  "excluded_wait_seconds": 0,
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

Measure every sub-prompt with a separate automatic system timestamp pair bound to the current UC ID, run ID, repair ID and before/after source revision. Capture timezone-qualified ISO-8601 plus Unix epoch milliseconds immediately before executing the repair and again after correction plus permitted evidence collection, before appending the audit. Normally `duration_seconds = raw_duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000`. If researcher waiting or tool/service unavailability interrupts an open repair, preserve those raw endpoints and subtract only explicit, non-overlapping `excluded_wait_intervals` contained within them and supported by an evidence note; then `duration_seconds = raw_duration_seconds - excluded_wait_seconds`. Reject missing endpoints or identity, negative duration, unsupported/overlapping exclusions, or an ISO/epoch mismatch over one second. `status` is `resolved`, `unresolved` or `blocked`.

## Categories and triggers

- `technical`: syntax, type-check, compile, lint, startup, dependency/build integration or other execution-enabling defect.
- `ui`: inspected design/accessibility mismatch.
- `flow`: approved functional-flow mismatch.

Allowed triggers are `syntax`, `compile`, `lint`, `runtime`, `ui_review` and `flow_review`.

Security resources, SR assessment rows, SAST/DAST findings and scanner observations are excluded from repair selection. Category `security` and triggers `sca`/`security_review` are prohibited in RQ3.

If one defect spans categories, select the category of the stated repair objective and list all affected IDs. Do not duplicate one invocation as multiple repair entries.

## Audit invariants

- Persist first-pass non-security telemetry/evidence before `repair-001`.
- Persist the exact free-form AI-authored repair prompt at `sub_prompt_path`; no repair template is used.
- The repair loop closes before the isolated source-based SR assessment begins.
- Append current status and evidence; never rescore history.
- Count every repair entry in total sub-prompts, time and tokens.
- Preserve each repair's own raw endpoint pairs and duration; aggregate durations are derived and never replace per-repair values.
- Enforce at most 10 repair records per generation run; never create `repair-011`.
- Retain `security_repair_sub_prompt_count` as `0` for schema compatibility.
