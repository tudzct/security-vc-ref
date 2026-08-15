# Security point selection gate

Run this logical gate before generating a security resource or security coding prompt. For new runs, read the researcher decision from a Confirmed unified configuration governed by `EXPERIMENT-CONFIGURATION-GATE.md`; Codex must not infer or default it. The researcher may still supply the decision interactively when creating that configuration.

## Option 1 - `researcher_selected`

The researcher supplies the exact SEC IDs to include from the active A01/A02 catalog.

- Require at least one valid, unique SEC ID.
- Preserve the researcher-supplied list and category totals exactly.
- Record every unselected SEC as excluded by researcher selection, not as an AI applicability decision.
- Codex may explain likely applicability and risks but must not add or remove an SEC without a new researcher decision.

## Option 2 - `all_catalog`

Include all 14 active SEC: seven A01 and seven A02 criteria.

- Instantiate all 14 SEC as SRs and freeze a 7/7, 14-point denominator.
- Do not silently omit a criterion because it appears inapplicable to the UC.
- Do not invent feature behavior merely to make a criterion applicable. State actual UC applicability in the SR context.

## Required artifact

Create `docs/02-construction/implementation/<UC-ID>/security-point-selection.md` from `templates/security-point-selection.template.md` before generating the security resource:

```yaml
---
uc_id: <UC-ID>
selection_mode: researcher_selected | all_catalog
selected_sec_ids: [<exact SEC IDs>]
category_totals:
  A01: <integer>
  A02: <integer>
  overall: <integer>
researcher: <name or stable team identifier>
decided_at: <ISO-8601 timestamp>
catalog_revision: <path/revision or checksum>
configuration_artifact: docs/05-experiments/configurations/<CONFIG-ID>.json
configuration_checksum: sha256:<checksum>
---
```

For `all_catalog`, include all 14 active IDs and require totals A01=7, A02=7, overall=14. For `researcher_selected`, derive totals only from the explicit A01/A02 list. Reject A03 IDs for new runs, missing researcher identity, decision time, mode, IDs, invalid IDs, duplicates or inconsistent totals. Historical A03 artifacts remain read-only and must not be mixed into new comparison groups. The projection and unified configuration must agree exactly for researcher, mode, SEC IDs, category totals, catalog revision and decision time.

Never compare or aggregate runs from different selection modes as one experimental group unless the methodology explicitly models selection mode as an independent variable.
