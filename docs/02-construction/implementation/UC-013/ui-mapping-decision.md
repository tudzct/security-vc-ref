---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-013
source_use_case: docs/01-inception/use-cases/uc-13-view-goals-list.md
figma_dataset_id: 2026-10-07-003
figma_node_id: 66:5829
figma_snapshot_dir: resource/figma-design-dataset/2026-10-07-003/nodes/66-5829
figma_manifest_checksum: sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108
generated_by: Codex / pre-run prompt generation
generated_at: 2026-10-11T21:12:28.872+07:00
navigation_decision_approved_at: 2026-10-11T21:17:00.248+07:00
---

# UC-013 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-13-view-goals-list.md`.
- Frozen Figma visual source: dataset `2026-10-07-003`, node `66:5829`, frame `110. Goals`.
- Neither immutable source was edited. The UC controls behavior; the frozen dataset controls the populated-page appearance.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Navigate to `/goals` | Display the Goals page for an authenticated application user | `66:5829` / `110. Goals` | covered | None |
| Loading | Show a spinner or skeleton while `GET /api/v1/goals` is pending | Goals content region | missing | Reuse the card geometry and neutral gray palette as skeleton blocks. |
| Populated savings goal | Show Target Achieved, Target Amount and Adjust Goal | Savings Goal card | covered | Bind UC values to the existing labels and gauge presentation. |
| Populated expense goals | Show categories and target amounts | Expenses Goals by Category cards | covered | Render one token-consistent card per returned category. |
| Empty goals | Show the researcher-selected message and a create-goal control | Goals content region | missing | Center the message in a white Figma-style card and add the smallest teal outlined create-goal link/button consistent with Adjust Goal controls. |
| Unauthorized | Redirect to `/login` on HTTP 401 | Not represented in the populated frame | covered | Behavioral transition only; do not invent a new Goals-page visual. |
| System error | Show the UC-friendly error message | Goals content region | missing | Use the empty/loading content region with existing typography and a safe retry action only if existing project conventions support it. |

Researcher-approved navigation targets: the empty-state create control navigates to `/goals/new`; the Savings Goal `Adjust Goal` control navigates to `/goals/:goalId/edit`. UC-013 does not implement the destination forms or mutation APIs.

## Figma node disposition

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| `66:5829` | Full Goals page | `screenshot.png`, `export.png`, `assets/asset-001.png` | `render-functional` | Page shell and UC states | Root visual contract. |
| `611:2788` | Dashboard composition | `assets/asset-001.png` reference | `render-functional` | Navigation and Goals content hierarchy | Preserve sidebar, header, cards, spacing, typography and colors. |
| Savings Goal card | Target Achieved, This month Target, gauge, Adjust Goal | reference image | `render-functional` | Bind saving-goal data; Adjust Goal follows the UC-defined control | Explicit UC content. |
| Saving Summary chart | This month / Same period last month chart | reference image | `render-visual-only` | No invented API or navigation | Visible in Figma but unsupported by UC13 data contract. |
| Expense category cards | Housing, Food, Transportation, Entertainment, Shopping, Others | reference image | `render-functional` | Bind returned categories and amounts | Explicit UC list behavior; categories are data-driven. |
| Expense-card Adjust controls | Adjust buttons and edit icons | reference image | `render-visual-only` | No invented route/API | Visible in Figma but UC13 defines only viewing and the Savings Goal Adjust Goal control. |
| Sidebar/header/profile/search | Dashboard chrome | reference image | `render-visual-only` except existing navigation | Preserve existing project navigation only | Required visible-node coverage without inventing new behavior. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Required fonts and availability decision: use the existing project font stack while matching the reference weights and sizes; do not add an unapproved remote font dependency.
- Structural coverage target: `100%` of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: `>= 0.90` when the comparison environment is deterministic.
- Recorded rendering tolerances/limitations: chart content remains visual-only because UC13 exposes no chart-series API; dynamic category names may differ from the reference labels.
- Required runtime screenshots/states: populated reference viewport plus loading, empty and safe-error states when retained as evidence by the active run.

## Non-gating status

This record is optional traceability, not a researcher approval artifact or a source-generation gate. The checksum-valid Figma dataset is the visual contract; the immutable UC is the behavioral contract. Stop only for an invalid/incomplete dataset or a material behavioral, authorization, API or schema conflict.
