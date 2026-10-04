---
artifact_type: legacy-security-coding-resource
uc_id: <UC-ID>
security_point_selection_mode: researcher_selected | ai_suggested_researcher_confirmed | all_catalog
security_point_selection_artifact: docs/02-construction/implementation/<UC-ID>/security-point-selection.md
experiment_configuration_artifact: docs/05-experiments/configurations/<CONFIG-ID>.json
experiment_configuration_checksum: sha256:<checksum>
---

# <UC-ID> Security Coding Resource

## Assets, actors, trust boundaries and data classification

`[CONTEXT]`

## Security Requirements

Project every gate-selected requirement exactly from the canonical JSON (CWE + MITRE Potential Mitigations). In `all_catalog` mode this means all 50 active SEC with the catalog allocation A01–A10 = 7–6–1–6–5–6–5–5–3–6. Do not rewrite, specialize or invent SR content.

### Security Requirement: [exact cwe_id] [exact cwe_name]

**Requirement ID:** `[SR-<UC>-<CATEGORY>-<NN>]`

**SEC ID / CWE:** `[exact sec_id]` / `[exact cwe_id]`

**Security point:** `1`

**Catalog entry:** Copy every canonical JSON field exactly according to `resource/format_security.md`.

**Traceability:** Record AC/BR IDs, affected layers and the locations of the scoped behavior separately. Traceability must not change the SR.

## Frozen security scoring baseline

| Category | Selected SEC/SR IDs | Total points |
|---|---|---:|
| A01 | | |
| A02 | | |
| Overall | | |

Freeze this table before source generation. One selected SEC instantiated as an SR equals one point.

## Unselected catalog items and rationale

| SEC ID | Exclusion basis / applicability note |
|---|---|

In `researcher_selected` and `ai_suggested_researcher_confirmed` modes, record every unselected active SEC as excluded by researcher selection. In `all_catalog` mode, this table must be empty.

## Residual risk and decisions

Do not generate tests or test cases from this resource.
