## Run context

- Use case: `UC-003 - Recover Password`
- Parent prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair ID: `repair-003`
- Category / trigger: `ui / ui_review`
- Error evidence: at the frozen `1920x1364` reset-password viewport, the shared fixed `min-h-[640px]` main region pushes the footer below the viewport, unlike frozen Figma node `429:9808`; the forgot-password node uses a taller `1920x1436` viewport and needs its existing content height preserved.
- Error fingerprint: `uc003-reset-fixed-main-height-viewport-overflow`
- Source revision before: `sha256:1bbb4efab0dfe14f9ed32aef94b92f757c954b10cdc45886722a3b72d909f1a1`
- Timing start: `2026-09-23T12:50:58.8581821+07:00`

## Objective

Use route-specific main-region minimum heights for the two recovery screens so each frozen Figma viewport contains the complete footer while preserving the existing responsive shell and feature behavior.

## Boundaries

- Change only shared layout sizing for `/forgot-password` and `/reset-password`.
- Add no application behavior, dependency, API, schema, test, or test case.
- Preserve all recovery copy, validation, accessibility, security controls, and non-recovery route layout.
- Rebuild the current frontend image and repeat the two exact-viewport visual observations plus the bounded runtime smoke evidence.
