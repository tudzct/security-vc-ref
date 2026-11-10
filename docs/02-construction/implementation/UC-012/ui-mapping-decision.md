---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-012
source_use_case: docs/01-inception/use-cases/uc-12-change-password.md
figma_dataset_id: clicon-v1-2026-09-21
figma_node_id: "493:12618"
figma_snapshot_dir: resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-12618
figma_manifest_checksum: sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
generated_by: pre-run prompt generation
generated_at: 2026-10-28T00:26:04.2274988+07:00
---

# UC-012 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-12-change-password.md`.
- Frozen Figma visual source: dataset `clicon-v1-2026-09-21`, node `493:12618`, 984 × 420.
- Neither immutable UC content nor the frozen dataset was edited.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Empty masked fields | Current, new and confirmation passwords start empty and masked | `493:12620`, `493:12602`, `493:12605` | covered | Native password inputs preserve the captured geometry. |
| Independent visibility | Each eye toggles only its field and never submits | eye instance under each input | covered | Use accessible icon buttons inside the captured right-hand icon position. |
| Deliberate submit | Submit exactly the password form once | `493:12549` | covered | Correct captured typo `PASSOWRD` to UC-required `PASSWORD`; pending label stays within the same button. |
| Shared password policy | Show `At least 8 characters, up to 72 UTF-8 bytes.` | new-password field area | missing | Add concise helper text below New Password using the same 14 px Public Sans and gray palette. |
| Recovery route | Link to `/forgot-password` without bypassing current-password verification | panel content | missing | Add a compact supplementary link adjacent to the Current Password label/feedback region. |
| Unsaved-profile interlock | Explain and disable password submit while UC-11 profile draft is dirty | panel feedback region | missing | Add an inline notice above the submit button without changing the separate profile form. |
| Validation and request feedback | Field errors plus request, wait and uncertain-result states | panel feedback region | missing | Insert bounded inline rows below affected inputs and above the action; do not add a modal or new page. |
| Success/401 navigation | Clear secrets/auth UI and navigate to existing Sign In | existing `/sign-in` page | behavioral, outside captured node | Pass only the documented safe message in navigation state; no success modal. |

## Figma node disposition

Every visible group is retained; supplements are UC-required visual inferences rather than evidence from hidden Figma states.

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| `493:12548` | CHANGE PASSWORD heading | none | render-functional | Labels the integrated settings panel | Preserve 52 px header, border and uppercase typography. |
| `493:12601` | Three-field vertical stack | none | render-functional | Owns exact three password values only | Preserve 24 px left inset, 16 px field gap and 936 px desktop width. |
| `493:12620` | Current Password | `assets/context/63793.svg` | render-functional | Current credential and independent visibility toggle | Do not apply the new-password minimum to this field. |
| `493:12602` | New Password / `8+ characters` | `assets/context/63793.svg` | render-functional | New credential, policy validation and visibility toggle | Preserve placeholder; UC helper adds the byte maximum. |
| `493:12605` | Confirm Password | `assets/context/63793.svg` | render-functional | Exact confirmation match and visibility toggle | Keep errors associated with this field. |
| `493:12549` | Orange action button | none | render-functional | One deliberate form submission | Preserve `#FA8232`, 48 px line-height and 24 px horizontal padding. |

## Visual fidelity contract

- Natural reference viewport: node size 984 × 420 within the existing `/account/settings` content column.
- Required fonts and availability decision: use the project's existing Public Sans loading and weight conventions.
- Structural coverage target: `100%` of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: `>= 0.90` when the comparison environment is deterministic.
- Recorded tolerances: UC-required helper, recovery link, notices and feedback may increase panel height; captured alignment, borders, color and spacing remain the basis.
- Required runtime screenshots/states: pristine empty panel at natural width and one retained UC-required feedback state if referenced by audit or repair evidence.

## Non-gating status

This is autonomous traceability, not a researcher approval artifact. The immutable UC controls behavior and the frozen dataset controls visuals.
