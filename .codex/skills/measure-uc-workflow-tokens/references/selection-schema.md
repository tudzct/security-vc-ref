# UC workflow token selection

Create this file in a temporary workspace. Do not retain it as a second canonical research artifact.

```json
{
  "uc_id": "UC-001",
  "run_id": "RUN-UC001-001",
  "run_artifact": "D:/research/security-vibe-coding/docs/05-experiments/UC-001/RUN-UC001-001.json",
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
        },
        {
          "turn_id": "<completed headless continuation turn id>",
          "phase": "repair",
          "label": "repair-002",
          "continuation_of": "<immediately preceding selected turn id>"
        }
      ],
      "excluded_turns": [
        {
          "turn_id": "<turn inside the bounded interval>",
          "reason": "Unrelated repository operation"
        },
        {
          "turn_id": "<interrupted usage-limit predecessor>",
          "reason": "Usage limit interrupted this task before model or tool execution",
          "gap_kind": "usage_limit"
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
      "message_source": "assistant",
      "required_terms": ["RUN-UC001-001", "complete"]
    },
    "required_markers": ["UC-001", "$run-secure-aidlc"]
  }
}
```

`run_artifact` must be the canonical finalized (`run_status: complete`) run JSON and must contain exactly the same `uc_id` and `run_id`. The example's IDs and terms must be replaced with the actual run and inspected text. Each selected turn must use exactly one of `turn_id` or `turn_number`. A raw task with a `turn_context`, completed token telemetry and no user message is a continuation turn. Select it only when it is in scope and set `continuation_of` to the raw `predecessor_turn_id`; the predecessor must be the immediately preceding selected turn or an immediately preceding excluded `gap_kind: usage_limit` row that the extractor proves has no token update, tool call, usage counter or telemetry error. Never synthesize a user message or message hash. Allowed phases:

- `prompt_generation`
- `configuration_and_approval`
- `initial_source_generation`
- `audit`
- `repair`
- `runtime_verification`
- `finalization`

Use `label` to map a repair turn to its canonical `repair-NNN` entry. The extractor fails closed when a selected turn is absent or has no token telemetry.

`workflow_evidence` is mandatory. Its `start` must be the first selected turn and its `terminal` the last selected turn. Start terms are checked in the user message. Terminal `message_source` is `user` (default) or `assistant`; every terminal term must occur in that chosen message. `required_markers` must each occur in at least one selected user message, including an explicit UC/run identity. Use the same completed turn's assistant finalization response for a generic approval. Never claim that arbitrary text matching establishes the semantic scope: review it before measuring.

`scope_label` is `end_to_end_uc_workflow` or `source_generation_to_finalization`. The former must cover the recorded prompt-generation interval as well as initial source generation, every repair and finalization; the latter excludes the prompt interval. Each selected turn must have a completed task/turn event. A mixed turn remains indivisible. Sessions are chronological; provide each session once, even if it contains several selected intervals.

Schema 4 retains the UC/run identity, source/time binding, workflow anchors, selected message hashes and explicit continuation/predecessor bindings inside its checksum. Each public session stores the checksum and byte length of the raw prefix through its selected terminal turn, plus the whole-file checksum at measurement. Later appends do not invalidate the prefix. Historical schema 3 user-turn observations remain valid. Keep raw sessions accessible for replay; public hashes alone cannot reconstruct missing telemetry.

An excluded usage-limit gap remains part of the public evidence with its message hash, raw turn identity, incomplete status and zero counters. This exception removes only non-billable elapsed waiting time from the logical chain; it never permits a completed, token-bearing, tool-bearing or malformed turn to be skipped.

For a run without `finalized_at`, keep `finalized_at: null`; do not modify the run to manufacture a timestamp. Select the existing completed assistant response that identifies the exact run ID and reports completion (for example `complete`, `hoàn tất` or `hoàn thành`). The source revision comes from canonical `security.source_revision` and is retained in the checksummed run binding; it need not be printed in chat. Review the actual completion evidence and interval coverage. Do not ask for an extra finalization turn. If the workflow really is unfinished or telemetry is missing, report that specific gap instead of inventing an endpoint.

Later measurement, reporting and skill-maintenance turns lie outside the selected bounds and need no entries in `excluded_turns`. The extractor rejects selected turns explicitly invoking `$measure-uc-workflow-tokens`; natural-language measurement/report requests must also be excluded during scope review. Exception: the first selected user turn may mention the planned later measurement when it also invokes `$run-secure-aidlc` and carries an explicit UC/run marker; the same turn must be bound as the workflow start. Later measurement/report requests remain outside the workflow. A successful measure does not authorize changing a historical observation.

The public result intentionally omits absolute session paths and message text. It retains session basename/hash, turn ID/number, turn kind, continuation/predecessor binding when applicable, message hash, timestamps, model, token breakdown, tool-call count and phase.

Run the extractor in a separate post-run metrics turn after the selected terminal-finalization turn has completed. Do not select the measurement/reporting turn itself.

Use `measure --selection <selection.json> --write-run` to persist a new observation, then `verify --run <run.json> --session-root <authorized-directory>`. Never paste JSON through a serializer that changes timestamps or numeric types. The canonical calculator rejects mismatching observation checksums or totals. Historical schema 2 or 3 observations are not silently upgraded.
