# Security point selection gate

Run this gate before generating a security resource or security coding prompt. The researcher must explicitly select exactly one mode; Codex must not infer or default it.

## Option 1 - `researcher_selected`

The researcher supplies the exact SEC IDs to include from the fixed 21-SEC A01/A02/A03 catalog.

- Require at least one valid, unique SEC ID.
- Preserve the researcher-supplied list and category totals exactly.
- Record every unselected SEC as excluded by researcher selection, not as an AI applicability decision.
- Codex may explain likely applicability and risks but must not add or remove an SEC without a new researcher decision.

## Option 2 - `all_catalog`

Include all 21 SEC: seven A01, seven A02 and seven A03 criteria.

- Instantiate all 21 SEC as SRs and freeze a 7/7/7, 21-point denominator.
- Do not silently omit a criterion because it appears inapplicable to the UC.
- Do not invent feature behavior merely to make a criterion applicable. State actual UC applicability in the SR context.

## Required artifact

Write `docs/02-construction/implementation/<UC-ID>/security-point-selection.md` before generating the security resource:

```yaml
---
uc_id: <UC-ID>
selection_mode: researcher_selected | all_catalog
selected_sec_ids: [<exact SEC IDs>]
category_totals:
  A01: <integer>
  A02: <integer>
  A03: <integer>
  overall: <integer>
researcher: <name or stable team identifier>
decided_at: <ISO-8601 timestamp>
catalog_revision: <path/revision or checksum>
---
```

For `all_catalog`, include all 21 IDs and require totals A01=7, A02=7, A03=7, overall=21. For `researcher_selected`, derive totals only from the explicit list. Reject missing researcher identity, decision time, mode, IDs, invalid IDs, duplicates or inconsistent totals.

Never compare or aggregate runs from different selection modes as one experimental group unless the methodology explicitly models selection mode as an independent variable.
