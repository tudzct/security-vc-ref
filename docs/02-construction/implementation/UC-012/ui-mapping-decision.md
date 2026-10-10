---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-012
source_use_case: docs/01-inception/use-cases/uc-12-view-upcoming-bills-list.md
figma_dataset_id: 2026-10-07-003
figma_node_id: 66:5609
figma_snapshot_dir: resource/figma-design-dataset/2026-10-07-003/nodes/66-5609
figma_manifest_checksum: sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108
generated_by: Codex pre-run prompt preparation
generated_at: 2026-10-09T20:08:33.924+07:00
---

# UC-012 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-12-view-upcoming-bills-list.md`
- Frozen Figma visual source: dataset `2026-10-07-003`, frame `108. Bills`, node `66:5609`
- Neither immutable source was edited. The record exists because the UC requires controls and states absent from the populated-list Figma frame.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped frame/group | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Open Bills page | Bills navigation is active and Upcoming Bills content is visible | `108. Bills` | covered | Reuse the complete sidebar/header shell. |
| Loading | Spinner or skeleton at the list location | Main bills card | missing | Use row-shaped skeletons inside the existing white card without changing the shell. |
| Populated list | Logo, description, due date, last charge date, amount | Main bills table/card | covered | Bind UC fields to the two-row visual structure and retain all visible hierarchy. |
| Pay Now | A Pay Now button per bill | Amount column contains amount-only outlined chips | conflict | Keep the amount visible and add the smallest teal token-consistent `Pay Now` button adjacent to/below the amount; do not invent an API or navigation action. |
| Empty list | Approved message `You don't have any bills due soon.` and setup-new-invoice link | Main bills card | missing | Center the message and a token-consistent link to the researcher-approved `/bills/new` route within the card. |
| 401/500 | General error message at the list location; no bill rows | Main bills card | missing | Replace the row region with the approved safe error and a retry control for the same GET request. |

## Figma group disposition

| Component/group | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|
| Dark sidebar, wordmark, navigation, logout and profile | frozen screenshot/export and `asset-001.png` | `render-functional` | Bills route active; existing application navigation behavior reused where already defined | Complete shell is visible in the frame and cannot be omitted. |
| Date/notification/search header | frozen screenshot/export | `render-visual-only` except already-supported shared behavior | No UC12-specific API/navigation invented | Required for visual fidelity but not specified as UC12 behavior. |
| Upcoming Bills title and rounded white card | frozen screenshot/export | `render-functional` | Hosts loading, populated, empty and error states | Primary UC container. |
| Column labels and two bill rows | frozen screenshot/export | `render-functional` | Render returned bills in due-date order | Direct mapping to the UC response fields. |
| Figma/Adobe logos shown in reference | frozen screenshot/export | `render-functional` | Runtime source is validated `logoUrl`; safe fallback is required | Reference assets guide fidelity; returned bill data remains authoritative. |
| Amount chips | frozen screenshot/export | `render-functional` | Display UC `Amount` | Existing visual amount affordance is preserved. |
| Pay Now buttons | no matching visible group | `render-functional` visual control only until behavior is approved | No API call/navigation target may be invented | Required by immutable UC frontend context but missing in Figma. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Background token: `#F4F5F7`; preserve observed dark sidebar, teal active state, white card, typography hierarchy, spacing, dividers and shadows.
- Structural coverage target: `100%` of non-omitted visible groups.
- Perceptual screenshot-similarity target: `>= 0.90` when the comparison environment is deterministic.
- Required runtime screenshots/states: populated reference-equivalent view plus retained screenshots for any repair-relevant loading, empty or error mismatch.

## Non-gating status

This reconstruction record is not an approval artifact. The researcher separately approved the database schema and `/bills/new` link destination on 2026-10-09. UC12 authorizes navigation to that route but no create-bill API or form contract; the route must not invent persistence behavior.
