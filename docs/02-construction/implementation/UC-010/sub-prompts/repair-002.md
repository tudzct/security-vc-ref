# UC-010 bug-fixing sub-prompt — repair-002

## Run context

- Parent: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md`
- Category / trigger: technical / compile
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Evidence: TypeScript `TS2322` at `ExpenseSummaryPage.tsx:105`: tooltip formatter narrows Recharts `ValueType | undefined` to `number`.
- Fingerprint: `fe-ts2322-recharts-tooltip-formatter-value-type`
- Requirement IDs: none; preserve chart values and safe tooltip behavior.
- Source revision before: `sha256:70fef670ec0ac2d93c73008f32d1eb3cea646c745df50398055bfa216dc3d0e5`
- Start: `2026-10-09T16:39:25.736+07:00` / `1791538765737`

## Objective

Narrow the library-provided tooltip value inside the formatter and keep a safe fallback. Change no API, state flow, chart semantics, styling, or unrelated source. Rerun only the frontend production build. Do not create or run tests.
