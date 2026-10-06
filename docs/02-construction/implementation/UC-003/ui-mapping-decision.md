---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-003
source_use_case: docs/01-inception/use-cases/uc-03-view-transaction-list.md
figma_dataset_id: 2026-08-14-001
figma_node_id: "66:5474"
figma_snapshot_dir: resource/figma-design-dataset/2026-08-14-001/nodes/66-5474
figma_manifest_checksum: sha256:979d2817b83b9e0c71769bb7487f519b07522a75ab98a489294ad7b7c8cede93
generated_by: Codex prompt-generation (pre-run)
generated_at: 2026-10-06T13:59:53.6989878+07:00
---

# UC-003 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-03-view-transaction-list.md`.
- Frozen Figma visual source: dataset `2026-08-14-001`, frame `107. Transactions`, node `66:5474`, natural viewport `1440 × 1024`.
- Researcher-resolved downstream UI contract: the empty state displays exactly `You have no transactions recorded.`
- Neither immutable source was edited.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma group | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Open `/transactions` | Render the protected transactions page | Full `107. Transactions` frame | covered | Bind the visible Transactions sidebar item to the current route. |
| Default list | Select `All` and load the first page | Visible `All` tab and transaction table | covered | None. |
| Filter | Select `Revenue` or `Expense` and replace the list | Visible Revenue and Expenses tabs | covered | The UC API value remains singular `Expense`; the visible label remains `Expenses` to match Figma. |
| Load more | Increase offset and append results | Visible `Load More` button | covered | Show only while `hasMore` is true; preserve its geometry and tokens. |
| Empty list | Display the approved empty message | No empty state in the captured frame | missing | Replace the table rows and Load More action with centered text `You have no transactions recorded.` inside the existing white table card. |
| Loading | Show Spinner/Skeleton instead of the list | No loading state in the captured frame | missing | Use row-shaped skeletons within the existing table card without changing its outer geometry. |
| API failure | Display the safe fixed frontend message | No error state in the captured frame | missing | Replace list rows with `Could not load transaction list. Please try again.` inside the table card; do not expose backend details. |

## Visible-group disposition

The captured design context is flattened below the root frame, so groups use stable visual roles rather than invented Figma node IDs.

| Group | Rendering mode | Behavior |
|---|---|---|
| Sidebar, wordmark, navigation labels, logout/profile region | visual structure with UC-backed Transactions route | Preserve every visible group; do not invent APIs for Figma-only navigation. |
| Date header, notification indicator and search field | visual-only | Preserve appearance; UC3 defines no search, notification or date API behavior. |
| `Recent Transaction` heading | visual-only heading | Preserve exact visible hierarchy. |
| All / Revenue / Expenses tabs | functional | Map to API values `All`, `Revenue`, `Expense`. |
| Transaction table headers and rows | functional | Render item icon, Items, Shop Name, Date, Payment Method and Amount. |
| Load More button | functional | Append the next page while `hasMore` is true. |
| Inferred empty/loading/error states | functional state | Reuse the table card, typography, spacing and color tokens. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Structural coverage target: `100%` of visible groups.
- Perceptual screenshot-similarity target: `>= 0.90` in a deterministic environment.
- Required runtime screenshots/states: populated All tab, Revenue/Expense filtered state, loading state, approved empty state, error state, and appended Load More state.
- Figma-only controls remain visual-only unless the immutable UC defines their behavior.

## Non-gating status

This record captures the required state inference and does not require separate researcher approval. The checksum-valid dataset remains the visual contract and the immutable UC plus the recorded downstream message decision remain the behavioral contract.
