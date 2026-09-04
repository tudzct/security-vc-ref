# UC workflow token selection

Create this file in a temporary workspace. Do not retain it as a second canonical research artifact.

```json
{
  "uc_id": "UC-001",
  "run_id": "UC-001-Terra-LOW-R1",
  "run_artifact": "D:/research/security-vibe-coding/docs/05-experiments/UC-001/UC-001-Terra-LOW-R1.json",
  "scope_label": "end_to_end_uc_workflow",
  "sessions": [
    {
      "path": "C:/Users/<researcher>/.codex/sessions/YYYY/MM/DD/rollout-....jsonl",
      "turns": [
        {
          "turn_id": "<exact turn id>",
          "phase": "initial_source_generation"
        },
        {
          "turn_number": 7,
          "phase": "repair",
          "label": "repair-001"
        }
      ],
      "excluded_turns": [
        {
          "turn_id": "<turn inside the bounded interval>",
          "reason": "Unrelated repository operation"
        }
      ]
    }
  ],
  "workflow_evidence": {
    "start": {
      "session_index": 0,
      "turn_id": "<exact first selected turn id>",
      "required_terms": ["$run-secure-aidlc", "UC-001"]
    },
    "terminal": {
      "session_index": 0,
      "turn_number": 8,
      "required_terms": ["Approve runtime completion"]
    },
    "required_markers": ["UC-001", "$run-secure-aidlc"]
  }
}
```

`run_artifact` must be the canonical run JSON and must contain exactly the same `uc_id` and `run_id`. Each selected turn must use exactly one of `turn_id` or `turn_number`. Allowed phases:

- `prompt_generation`
- `configuration_and_approval`
- `initial_source_generation`
- `audit`
- `repair`
- `runtime_verification`
- `finalization`

Use `label` to map a repair turn to its canonical `repair-NNN` entry. The extractor fails closed when a selected turn is absent or has no token telemetry.

`workflow_evidence` is mandatory. Its `start` must be the first selected turn and its `terminal` the last selected turn. Both anchors must be selected turns and every `required_terms` term must occur in that turn's user message, case-insensitively. `required_markers` must each occur in at least one selected message. Choose stable, UC-specific markers such as the invoked workflow command and UC ID; do not use a generic phrase like `approve` alone. This prevents a later discussion, reporting, or tool-comparison turn from being attributed to the UC.

The public result intentionally omits absolute session paths and message text. It retains session basename/hash, turn ID/number, message hash, timestamps, model, token breakdown, tool-call count and phase.

Run the extractor in a separate post-run metrics turn after the selected terminal-finalization turn has completed. Do not select the measurement/reporting turn itself.
