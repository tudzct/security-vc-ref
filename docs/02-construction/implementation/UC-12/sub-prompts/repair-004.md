# repair-004 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: ui / runtime
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:775e433cbf67e69f5303996f44dceb544c0fbf3984e5ff5097d8df691cc081c7
Fingerprint: mobile-notifications-close-clipped
Evidence: docs/03-audit/UC-12/browser-flow.json: native preview/joined/cancel/failure passed, but close on mobile Notifications timed out. Source DeviceSnapshot6007_51161 has fixed438px Right header inside a mobile width318px content slot.
Automatic start: 2026-10-30T03:58:10.709+07:00 / 1793307490710

## Objective

Constrain mobile modal Right header/divider to the existing responsive content width and remove fixed desktop column height on mobile, so Notifications close stays visible and operable. Preserve captured desktop geometry, all assets, API and business behavior. Rebuild FE and repeat mobile flow.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
