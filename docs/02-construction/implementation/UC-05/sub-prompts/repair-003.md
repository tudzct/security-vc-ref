# UC-05 repair-003 — Focus an enabled viewer menu action

- Parent: docs/02-construction/coding-prompts/UC-05-security-coding-prompt.md (Approved).
- Run 100ms-uc05-20261028-01-r1; category ui; trigger ui_review; fingerprint viewer-ready-menu-disabled-initial-focus.
- Before source sha256:b3d6a324420f8d8b2f34481c43de5e6f74435e2eb22a5fe71b597efa516745ae; automatic start 2026-10-28T18:17:44.877+07:00 / 1793186264878.
- Requested model gpt-6.1-sol/high/standard; effective telemetry unavailable.
- Evidence: at READY, open Viewer session menu; Unmute audio is disabled; focus stays on trigger; Escape leaves menu expanded because key handler is inside the menu. Observed via current-source browser accessibility snapshots.
- Affected requirement: Prompt B keyboard/focus/Escape behavior and AF-1 viewer menu, no direct frozen SR.

## Objective
Focus the first enabled menu action, falling back to Close menu when playback is unavailable. Preserve return focus and close the menu on Escape even from its trigger. Do not change role/capabilities, playback state, API, schema, captured frame components or unrelated source. No tests/test cases. Rebuild/lint FE and current-source frontend runtime; repeat the READY/disabled-action keyboard journey before capturing end and appending audit.
