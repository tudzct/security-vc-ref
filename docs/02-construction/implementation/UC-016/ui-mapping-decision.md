---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-016
source_use_case: docs/01-inception/use-cases/uc-16-view-savings-summary-chart.md
figma_dataset_id: 2026-10-07-003
figma_node_id: 66:5829
figma_snapshot_dir: resource/figma-design-dataset/2026-10-07-003/nodes/66-5829
figma_manifest_checksum: sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108
generated_by: Codex / pre-run prompt generation
generated_at: 2026-10-12T11:21:29.853+07:00
---

# UC-016 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-16-view-savings-summary-chart.md`.
- Frozen Figma visual source: dataset `2026-10-07-003`, node `66:5829`, frame `110. Goals`.
- Neither immutable source was edited. UC16 controls chart behavior and data semantics; the frozen dataset controls the Goals-page composition, card geometry, typography, spacing and colors.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Navigate to Goals | Display the authenticated Goals page | `66:5829` / `110. Goals` | covered | Preserve the complete dashboard shell and Goals-page hierarchy. |
| Select year | Default to the current year and fetch whenever selection changes | Saving Summary dropdown | mismatched | Keep the Figma dropdown location and styling, but replace the month label with a bounded year selector as required by UC16. |
| Loading | Display a spinner instead of the chart | Saving Summary card body | missing | Center a token-consistent spinner inside the existing chart plot region without changing card dimensions. |
| Populated chart | Show January–December net savings for the selected and previous year | Saving Summary line-chart card | mismatched | Preserve the chart card, axes, grid, line styling and legend placement; use 12 month labels and the UC-required series semantics. |
| No data | Display the UC-defined no-transaction message when both series are empty | Saving Summary card body | missing | Replace only the plot region with centered neutral text while preserving the card header and year selector. |
| API error | Display “Unable to load data. Please try again later.” | Saving Summary card body | missing | Reuse the no-data placement and typography with safe error styling; do not expose server details. |

## Figma-to-UC mismatch normalization

| Figma content | UC16 requirement | Resolution |
|---|---|---|
| Dropdown example `Mar 2022` | Select a calendar year, default current year | Render the UC year value in the same dropdown geometry and typography. |
| Legend `This month` | Selected-year monthly savings | Use label `This Year` while retaining the dark teal line treatment. |
| Legend `Same period last month` | Same months of the previous year | Use label `Same period last year` while retaining the faint gray line treatment. |
| Day labels within May | January through December | Preserve axis styling and replace the scale labels with the 12 UC months. |
| Area-like daily curve | Two monthly line series | Preserve the card's visual language; render the two UC-defined Recharts lines without inventing additional metrics. |

## Figma node disposition

| Node/group | Rendering mode | Behavior | Rationale |
|---|---|---|---|
| `66:5829` full Goals page | `render-functional` | Page shell and UC states | Root visual contract. |
| `611:2788` dashboard composition | `render-functional` | Existing navigation plus Goals content hierarchy | Preserve all visible layout groups. |
| Saving Summary chart card | `render-functional` | Year selection, loading, success, empty and error states | Explicit UC16 scope. |
| Savings Goal card | `render-existing-functional` | Preserve behavior already supplied by other UCs | Visible in Figma; UC16 must not regress it. |
| Expense category cards and Adjust controls | `render-existing-functional` | Preserve existing behavior without adding UC16 APIs | Required visible-node coverage. |
| Sidebar/header/profile/search | `render-existing-or-visual-only` | Preserve existing project navigation only | Do not invent navigation or APIs. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Use the existing project font stack and established dashboard components; do not add an unapproved remote font dependency.
- Structural coverage target: `100%` of visible nodes/groups.
- Deterministic perceptual screenshot-similarity target: `>= 0.90`.
- Required runtime screenshot states: populated selected-year chart at the reference viewport, plus loading, empty and safe-error states when retained by the active run.

## Non-gating status

This record documents the required visual inference and content mismatch. It is not a researcher approval artifact. The checksum-valid dataset remains the visual contract and immutable UC16 remains the behavioral contract.
