# Model selection gate

Before every initial source-generation run, require the researcher to select and persist one complete requested model configuration. Never default, infer or store `null` for requested model fields.

## Fixed choices

| Choice | Research label | Requested model ID | Reasoning effort | Reasoning mode |
|---:|---|---|---|---|
| 1 | `Sol Light` | `gpt-5.6-sol` | `low` | `standard` |
| 2 | `Luna Medium` | `gpt-5.6-luna` | `medium` | `standard` |
| 3 | `Terra Medium` | `gpt-5.6-terra` | `medium` | `standard` |
| 4 | `Custom` | researcher supplies an exact supported model ID | researcher supplies an allowed effort | researcher supplies `standard` or `pro` |

When no valid choice is already present, stop before `codex --version`, timing or source edits and present the numbered list above. Ask the researcher to reply with `1`, `2`, `3`, or a complete custom tuple. Do not recommend or preselect a choice unless the researcher explicitly asks for a recommendation.

## Persistent artifact

Write the validated choice to `docs/02-construction/implementation/<UC-ID>/model-selection.md`:

```yaml
---
artifact_type: model-selection
status: Confirmed
uc_id: <UC-ID>
selected_at: <ISO-8601>
selection_source: <researcher message / experiment protocol assignment>
requested_label: <exact label>
requested_model_id: <exact model ID>
requested_reasoning_effort: <none|low|medium|high|xhigh|max>
requested_reasoning_mode: <standard|pro>
replicate_index: <positive integer>
run_order: <positive integer or null when explicitly unassigned>
audit_protocol: <fixed|matched|cross>
---
```

Use the confirmed initial-generation configuration as the requested repair configuration unless the researcher explicitly assigns a different repair model before that repair. Persist every repair's requested/effective fields separately.

## Null boundary

- Requested label, model ID, reasoning effort and reasoning mode MUST NOT be `null`, `unknown`, `not-requested` or inferred from the Codex client version.
- Effective model ID/snapshot/effort and token telemetry may be `null` only when the runner does not expose them; always record the reason.
- A friendly label alone is insufficient. Validate the exact tuple before proceeding.
