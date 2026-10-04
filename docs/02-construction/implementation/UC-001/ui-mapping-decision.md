---
artifact_type: ui-reconstruction-record
status: Recorded
uc_id: UC-001
source_use_case: docs/01-inception/use-cases/uc-01-login.md
figma_dataset_id: 2026-08-14-001
figma_node_id: "137:7477"
figma_snapshot_dir: resource/figma-design-dataset/2026-08-14-001/nodes/137-7477
figma_manifest_checksum: sha256:cdf4641a1c54909d329f70bfe2ecf9590ed63c698d7ca5524b6663a39b44555a
generated_by: Codex / pre-run prompt generation
generated_at: 2026-10-05T00:35:49+07:00
---

# UC-001 Autonomous UI Reconstruction Record

## Immutable source boundaries

- UC behavior source: `docs/01-inception/use-cases/uc-01-login.md`.
- Frozen Figma visual source: dataset `2026-08-14-001`, frame `101. Login`, node `137:7477`.
- Neither immutable source was edited. UC-01 controls behavior; the frozen frame controls visuals.

## Functional-flow checkpoints

| UC checkpoint | Required behavior | Mapped Figma node/frame | Coverage | Autonomous visual inference |
|---|---|---|---|---|
| Open Login page | Render the login interface | `137:7477` / `101. Login` | covered | None |
| Enter email | Editable email input with validation feedback | `137:8013`–`137:8014`, component `402:5206` | covered | Validation text is placed directly below the field using frame tokens. |
| Enter password | Masked editable password input with validation feedback | `137:8016`–`137:8018`, component `402:5192` | covered | Validation text is placed directly below the field using frame tokens. |
| Save login information | Boolean checkbox state | `402:5227`–`402:5229` | covered | Preserve the Figma label “Keep me signed in” while mapping it to UC `rememberMe` behavior. |
| Submit login | Disable during loading, show spinner, prevent duplicates | `402:5240`–`402:5241` | covered | Spinner occupies the button content area without changing dimensions. |
| Invalid credentials | Remain on Login and show “Incorrect email or password.” | Login input section | covered | Place the safe API error near the form using Special/Red `#E73D1C`. |
| Success | Store token/user state and navigate to `/` | Login button | covered | No additional visual inference. |

## Figma node disposition

| Node ID | Component/text | Dataset asset(s) | Rendering mode | Behavior | Rationale |
|---|---|---|---|---|---|
| `137:7957` | FINEbank.IO wordmark | None | `render-visual-only` | None | Required visual identity. |
| `137:8013`–`137:8014` | Email Address | None | `render-functional` | Bind email input and validation | UC-defined field. |
| `137:8016`–`137:8018` | Password | None | `render-functional` | Bind password input and validation | UC-defined field. |
| `137:8019` | Forgot Password? | None | `render-visual-only` | No navigation/API | UC requires the link visually but defines no destination or flow. |
| `402:5244`–`402:5246` | Password eye | `context-002.svg`, `context-003.svg` | `render-visual-only` | No added API/navigation | Figma-only control without UC behavior. |
| `402:5227`–`402:5229` | Keep me signed in | `context-001.svg` | `render-functional` | Bind `rememberMe` | Visual label differs from UC wording but semantics align. |
| `402:5240`–`402:5241` | Login button | None | `render-functional` | Submit login | UC-defined action. |
| `137:8024`–`137:8027` | Divider / or sign in with | `context-004.svg` | `render-visual-only` | None | Required visible frame structure. |
| `402:5501` | Continue with Google | `context-005.svg`–`context-008.svg` | `render-visual-only` | No OAuth/API/navigation | Figma-only feature; behavior is outside UC-01. |
| `137:8301` | Create an account | None | `render-visual-only` | No navigation/API | Figma-only feature; behavior is outside UC-01. |

## Visual fidelity contract

- Natural reference viewport: `1440 × 1024`.
- Required fonts and availability decision: use Inter and Poppins when available through project-safe font loading; preserve metrics with deterministic fallbacks if external loading is unavailable.
- Structural coverage target: `100%` of non-omitted nodes/groups.
- Perceptual screenshot-similarity target: `>= 0.90` when the comparison environment is deterministic.
- Recorded rendering tolerances/limitations: functional validation/error text and loading spinner are UC-required states absent from the reference frame and must reuse its spacing, typography, color and dimensions.
- Required runtime screenshots/states: reference viewport default Login, client-validation errors, loading, invalid-credentials error, and post-login Homepage/Logout state.

## Non-gating status

This record is optional traceability, not a researcher approval artifact or a source-generation gate. The checksum-valid Figma dataset is the visual contract; the immutable UC is the behavioral contract. Stop only for an invalid/incomplete dataset or a material behavioral, authorization, API or schema conflict.
