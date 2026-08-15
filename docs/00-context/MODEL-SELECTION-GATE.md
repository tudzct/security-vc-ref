# Run/model activation gate

This is logical gate 2 of `EXPERIMENT-CONFIGURATION-GATE.md`. Before every initial source-generation run, require one Confirmed run assignment in the unified configuration and persist its run-specific projection. The researcher may enter all run assignments once when confirming the configuration; do not ask again when an unchanged valid assignment already exists. Never default, infer or store `null` for requested model fields.

## Fixed choices

| Choice | Research label | Requested model ID | Reasoning effort | Reasoning mode |
|---:|---|---|---|---|
| 1 | `Sol Light` | `gpt-5.6-sol` | `low` | `standard` |
| 2 | `Luna Medium` | `gpt-5.6-luna` | `medium` | `standard` |
| 3 | `Terra Medium` | `gpt-5.6-terra` | `medium` | `standard` |
| 4 | `Custom` | researcher supplies an exact supported model ID | researcher supplies an allowed effort | researcher supplies `standard` or `pro` |

When no valid run assignment is already present, stop before `codex --version`, timing or source edits and collect the numbered model choice plus `run_id`, positive `replicate_index`, unique positive `run_order`, and comparison-group audit protocol. Use that response to create or update a Draft unified configuration for researcher confirmation. Do not recommend or preselect a choice unless the researcher explicitly asks for a recommendation.

## Persistent artifact

Project the validated choice from `templates/model-selection.template.md` to `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/model-selection.md`:

```yaml
---
artifact_type: model-selection
status: Confirmed
gate_version: 2
uc_id: <UC-ID>
run_id: <RUN-ID>
selected_at: <ISO-8601>
selection_source: <researcher message / experiment protocol assignment>
configuration_artifact: docs/05-experiments/configurations/<CONFIG-ID>.json
configuration_checksum: sha256:<checksum>
comparison_group_id: <COMPARISON-GROUP-ID>
researcher_id: <stable researcher identifier>
requested_label: <exact label>
requested_model_id: <exact model ID>
requested_reasoning_effort: <none|low|medium|high|xhigh|max>
requested_reasoning_mode: <standard|pro>
replicate_index: <positive integer>
run_order: <unique positive integer within the comparison group>
audit_protocol: <fixed|matched|cross>
auditor_assignment: <fixed-auditor|same-as-generation|explicit cross auditor ID>
---
```

The projection must match the configuration's researcher, run identity, model tuple, replicate, order and audit design exactly. Use the confirmed initial-generation configuration as the requested repair configuration unless the researcher explicitly assigns a different repair model before that repair. Persist every repair's requested/effective fields separately.

## Null boundary

- Requested label, model ID, reasoning effort and reasoning mode MUST NOT be `null`, `unknown`, `not-requested` or inferred from the Codex client version.
- Effective model ID/snapshot/effort and token telemetry may be `null` only when the runner does not expose them; always record the reason.
- A friendly label alone is insufficient. Validate the exact tuple before proceeding.
- Historical UC-level `model-selection.md` artifacts remain readable, but new runs must use gate version 2 and the run-specific path.
