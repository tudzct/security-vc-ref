---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-017
source_use_case: docs/01-inception/use-cases/uc-17-rate-delivered-order.md
figma_dataset_id: clicon-v1-2026-09-21
figma_node_id: "510:15928"
figma_snapshot_dir: resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/510-15928
figma_manifest_checksum: sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
generated_by: RUN-UC017-017
generated_at: 2026-10-30T10:03:17.4642337+07:00
---

# UC-017 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: docs/01-inception/use-cases/uc-17-rate-delivered-order.md.
- Frozen Figma visual source: dataset clicon-v1-2026-09-21, node 510:15928, 1920×1080 screenshot and local design context.
- Neither immutable source is edited. The UC corrects three captured visual states: heading, initial rating, and missing close interaction.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Trigger | Account-owned delivered order exposes Leave a Rating | Receipt heading/action inside node 510:15928 | covered | Existing disabled UC-16 action becomes state-driven. |
| Editable modal | Unselected rating, empty feedback and publish action | Modal 510:16516; rating 510:16522; feedback 510:16532; button 510:16533 | covered | Replace captured five-star value with Select a rating. |
| Correct title | Dialog identifies the review action | Captured heading component in 510:16516 | covered | Replace erroneous BILLING ADDRESS with Leave a Rating. |
| Close/focus | Close control, Escape/outside close and focus restoration | No dedicated close node in captured modal | covered | Add the smallest token-consistent top-right close button. |
| Pending/error | Disable submission/close and expose safe errors | Same modal hierarchy | covered | Add compact accessible status/error rows without changing its 472px hierarchy. |
| Existing review | Read-only saved rating/feedback | Same rating/feedback groups | covered | Reuse field hierarchy as a read-only view. |

## Figma node disposition

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| 510:15928 | Full order-detail page | Existing Clicon layout assets | render-functional | Preserve existing UC-16 page and account navigation. | Complete visual background beneath the overlay. |
| 510:16515 | Dark overlay | none | render-functional | Outside click closes only when not submitting. | Exact captured modal backdrop. |
| 510:16516 | White review dialog | none | render-functional | Focus trap, labelled modal and read-only/editable states. | Primary UC surface. |
| heading component | Captured BILLING ADDRESS | none | render-functional | Render Leave a Rating plus inferred close button. | UC explicitly corrects the source heading. |
| 510:16522 | Rating field and star treatment | a0846.svg, 4e117.svg | render-functional | Select integer 1–5; initial value unselected. | UC forbids implicit five-star submission. |
| 510:16532 | Feedback field | none | render-functional | Controlled plain-text feedback and errors. | Direct mapping to POST feedback. |
| 510:16533 | PUBLISH REVIEW | none | render-functional | One guarded submission. | Exact captured primary action. |
| Navigation, sidebar, receipt, products, activity, address and footer groups | Captured page background | Existing local Clicon assets | render-visual-only where not UC-backed | Preserve existing behavior; invent no new APIs. | Frozen frame is the complete visual contract. |

## Visual fidelity contract

- Natural reference viewport: 1920×1080.
- Font: existing Public Sans stack with system fallbacks.
- Structural coverage target: 100% of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: at least 0.90 when deterministic.
- Tolerances: dynamic order data may change text lengths; modal geometry, hierarchy, spacing, colors and overlay remain reference-bound.
- Required runtime screenshots/states: eligible receipt, editable modal, validation error, pending/uncertain state, saved read-only review, and ineligible state.

## Non-gating status

This is traceability only. It requires no separate researcher approval.
