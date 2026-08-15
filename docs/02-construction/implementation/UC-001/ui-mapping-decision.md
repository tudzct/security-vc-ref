---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-001
source_use_case: docs/01-inception/use-cases/uc-01-login.md
figma_dataset_id: 2026-08-14-002
figma_node_id: "137:7477"
figma_snapshot_dir: resource/figma-design-dataset/2026-08-14-002/nodes/137-7477
figma_manifest_checksum: sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
generated_by: gpt-5.6-sol/UC-001-SOL-LOW-R1
generated_at: 2026-08-15T18:03:10+07:00
---

# UC-001 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-01-login.md`.
- Frozen Figma visual source: dataset `2026-08-14-002`, frame `101. Login`, node `137:7477`.
- Neither the UC nor the frozen Figma dataset may be edited by this regeneration. This artifact records only downstream mapping decisions.
- Existing researcher-approved gap resolution from `repair-002` remains in force: the Homepage Login/Logout controls use the existing AppShell because the frozen Figma frame covers only the Login page.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Homepage Login trigger | Application user can select Login from Homepage | No node in `137:7477`; existing AppShell mapping from `repair-002` | missing | Already approved in `repair-002`; retain without redesigning Homepage |
| Navigate to Login page | Login trigger routes to `/login` | Frame `137:7477` | covered | Retain approved route behavior |
| Enter email | Editable, validated email input | `137:8013`, `137:8014`, input instance `402:5206/402:5207` | covered | `render-functional` |
| Enter password | Editable, required password input | `137:8016`–`137:8019`, input instance `402:5192/402:5193` | covered | `render-functional` |
| Save login information | Checkbox controls persisted login session | `402:5227`–`402:5229` | covered | Preserve exact Figma label “Keep me signed in”; attach UC remember-session behavior |
| Submit Login | Validate and call `POST /api/auth/login` | `402:5240`, `402:5241` | covered | `render-functional`, including disabled/loading state |
| Invalid credentials | Display exact safe error and remain on Login page | No explicit error-state frame; Login frame provides placement baseline | missing | Add only the UC-required inline error state without changing the idle layout |
| Successful login | Persist approved session data and return to Homepage | No success/Homepage frame in `137:7477` | missing | Retain behavior already implemented and approved |
| Logout visible after success | Show Logout on Homepage and clear session when selected | No node in `137:7477`; existing AppShell mapping from `repair-002` | missing | Already approved in `repair-002`; retain without redesigning Homepage |

## Figma node disposition

Every visible/interactive design node or component group is accounted for below. Child vector/path nodes inherit the rendering mode of their named parent group unless listed separately. These are autonomous reconstruction choices, not researcher approvals.

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| `137:7477` | Login frame/background | — | `render-visual-only` | Render `#F4F5F7` at the reference geometry | Required root visual structure |
| `137:8302`, `137:8063`, `137:8062` | Main vertical hierarchy | — | `render-visual-only` | Preserve exact container position, width, gaps and alignment | Prevent generic centered-card substitution |
| `137:7957` | `FINEbank.IO` wordmark | — | `render-visual-only` | Render exact text, casing, tracking, weights and primary color | Figma defines a typographic wordmark rather than a bitmap logo |
| `137:8010`–`137:8014`, `402:5206/402:5207` | Input section and Email Address input | — | `render-functional` | Editable email field; preserve label, dimensions, border, placeholder/value styling | Required by both UC and Figma |
| `137:8016`–`137:8019`, `402:5192/402:5193` | Password group and input | — | `render-functional` | Editable masked password field; preserve dimensions and header layout | Required by both UC and Figma |
| `402:5244`–`402:5246` | Eye icon | `context-002.svg`, `context-003.svg` | `render-functional` | Toggle masked/visible password while retaining the exact asset and geometry | Conventional local input behavior; no new API/business flow |
| `137:8019` | Forgot Password? | — | `render-visual-only` | Render with no invented navigation/API | Required visible component, but UC defines no recovery flow |
| `402:5227`–`402:5229` | Checkbox and “Keep me signed in” | `context-001.svg` | `render-functional` | Toggle `rememberMe`; preserve exact Figma text | Figma owns visible wording; UC owns remember-session behavior |
| `137:8021`, `402:5240`, `402:5241` | Login button group | — | `render-functional` | Submit, disable while loading and show a contained spinner/loading treatment | Required by UC; idle state must match Figma exactly |
| `137:8024`–`137:8027` | Divider and “or sign in with” | `context-004.svg` | `render-visual-only` | Render exact line, background cutout and text; no authentication behavior | Present in Figma, absent from UC behavior |
| `402:5501` and descendants | Continue with Google | `context-005.svg`–`context-008.svg` | `render-visual-only` | Render exact component without inventing OAuth behavior | Required for visual fidelity; UC defines no Google login |
| `137:8301` | Create an account | — | `render-visual-only` | Render exact component without inventing registration navigation | Required for visual fidelity; UC defines no registration flow |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`; responsive behavior may preserve the 400 px form and center it safely on narrower screens without changing desktop reference geometry.
- Required fonts and availability handling: Figma specifies Poppins for the wordmark and Inter for the interface. The FE implementation must use legally available deterministic local font assets when obtainable; otherwise record the limitation and continue repairing visual variance rather than opening a mapping gate.
- Structural coverage target: `100%` of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: `>= 0.98` when the same viewport, fonts, browser rendering and deterministic state are available.
- Recorded rendering tolerances/limitations: none accepted; font availability must be resolved during autonomous implementation as part of the `>= 0.98` target.
- Required runtime screenshots/states: desktop idle at `1440 × 1024`; client validation; invalid-credential error; loading/disabled button; successful return to Homepage with Logout. Only the Login-page states are compared to frame `137:7477`; Homepage controls are verified against `repair-002`, not against this Figma frame.
- Runtime gate after implementation: rebuild the FE image, restart the affected service, verify `/login` from the rebuilt container and compare a fresh screenshot—not a stale Docker image—to the frozen reference.

## Non-gating status

This record does not require researcher approval and does not block source regeneration. The FE regeneration is recorded as `repair-003`; its sub-prompt, time and token usage contribute to the aggregate repair and whole-UC metrics. Only an invalid/incomplete dataset or a material behavioral, authorization, API or schema conflict requires researcher QA.
