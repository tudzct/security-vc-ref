---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-002
source_use_case: docs/01-inception/use-cases/uc-02-user-registration.md
figma_dataset_id: 2026-08-14-002
figma_node_id: "137:8071"
figma_snapshot_dir: resource/figma-design-dataset/2026-08-14-002/nodes/137-8071
figma_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
generated_by: Codex prompt-generation (pre-run)
generated_at: 2026-10-05T22:19:46+07:00
---

# UC-002 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-02-user-registration.md`.
- Frozen Figma visual source: dataset `2026-08-14-002`, frame `102. Signup`, node `137:8071`, natural viewport `1440 × 1024`.
- Neither the UC nor the frozen dataset was edited. The dataset's canonical checksums validate after platform line-ending normalization for tracked text; binary captures remain byte-exact.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Open Registration screen | Display the signup form | `137:8071` / `102. Signup` | covered | None |
| Enter full name | Editable Full Name field | Visible `Name` field | covered | Bind the Figma `Name` field to `fullName`; preserve its label, size and styling. |
| Enter email | Editable Email field | Visible `Email Address` field | covered | None |
| Enter password | Password field with visibility affordance | Visible `Password` field and eye icon | covered | Eye control changes visibility locally only. |
| Confirm password | Editable Confirm Password field | Not present in the captured frame | missing | Insert one field directly below Password using the identical field dimensions, typography, border, vertical rhythm and eye treatment. Shift the following groups downward while preserving their internal spacing and centered column. |
| Submit | Sign Up action with loading/disabled state | Visible `Sign up` button | covered | Spinner/disabled treatment must preserve the button geometry and tokens. |
| Show validation/API errors | Inline safe messages while remaining on the page | No error state in frame | missing | Place the smallest token-consistent text message immediately below the affected input; preserve the column width and shift later content without overlap. |
| Successful registration | Save session and navigate to `/` | No success state in frame | covered by behavior source | Navigation is functional but does not add a visual state to this frame. |
| Navigate to login | Internal login link | Visible `Sign in here` link | covered | Link to `/login`. |

## Figma node disposition

The captured context is flattened below the root frame, so visible groups are inventoried by stable visual role rather than invented node IDs.

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| `137:8071` | Full signup frame and `#F4F5F7` background | `screenshot.png`, `export.png`, `assets/context-001.png` | `render-functional` | Registration page container | Root visual contract. |
| `visual-group:wordmark` | `FINEbank.IO` | Frozen raster reference | `render-visual-only` | None | Branding only. |
| `visual-group:title` | `Create an account` | Frozen raster reference | `render-visual-only` | None | Page heading. |
| `visual-group:name` | Name label/input | Frozen raster reference | `render-functional` | Updates `fullName` | UC-backed control. |
| `visual-group:email` | Email Address label/input | Frozen raster reference | `render-functional` | Updates `email` | UC-backed control. |
| `visual-group:password` | Password label/input/eye | `assets/raw-002.png` when applicable | `render-functional` | Updates password and toggles visibility | UC-backed control. |
| `inferred:confirm-password` | Confirm Password label/input/eye | Reuse the Password group's visual tokens/assets | `render-functional` | Updates `confirmPassword` and toggles visibility | Required by UC, absent from frame. |
| `visual-group:terms` | Terms-of-service sentence/link styling | Frozen raster reference | `render-visual-only` | No invented external destination | Figma-only text; UC defines no terms API/navigation. |
| `visual-group:signup` | Sign up button | Frozen raster reference | `render-functional` | Validates and submits registration | UC-backed action. |
| `visual-group:divider` | `or sign up with` divider | Frozen raster reference | `render-visual-only` | None | Preserve visible design group. |
| `visual-group:google` | Continue with Google button | `assets/raw-001.png` / captured Google artwork | `render-visual-only` | No OAuth/API/navigation | Figma-only control; UC defines no Google signup. |
| `visual-group:login-link` | `Already have an account? Sign in here` | Frozen raster reference | `render-functional` | Navigate to `/login` | UC explicitly requires a login-page link. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Required fonts and availability decision: identify the closest project-available font from the frozen reference; do not fetch an unrecorded remote font at runtime.
- Structural coverage target: `100%` of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: `>= 0.90` when the comparison environment is deterministic.
- Recorded rendering tolerances/limitations: the required Confirm Password and inline error groups increase form height. Keep the original centered column, widths, colors and group spacing; allow the column to move upward only as much as necessary to fit at `1440 × 1024` without clipping.
- Required runtime screenshots/states: default empty form, populated form, inline validation/password-mismatch state, API duplicate-email state, and loading/disabled submission state.

## Non-gating status

This record is optional traceability, not a researcher approval artifact or a source-generation gate. The checksum-valid Figma dataset is the visual contract; the immutable UC is the behavioral contract. Stop only for an invalid/incomplete dataset or a material behavioral, authorization, API or schema conflict.
