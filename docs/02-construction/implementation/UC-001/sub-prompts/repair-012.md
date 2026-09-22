## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-012`
- Category / trigger: `flow / flow_review`
- Error evidence: signup and verification pages collapse every API/network failure into one generic message and omit the approved field errors, recovery transitions, retry delays, and pending-state rules.
- Error fingerprint: `UC001:frontend-auth-error-recovery-contract-absent`
- Expected behavior: Prompt C/D and immutable UC frontend recovery behavior.
- Source revision before repair: `sha256:60018fc71d21c5bb856cafa4ef8bb0bc4b263ea81dd62bc30a1c1f8f348b5fdc`
- Automatic start: `2026-09-22T13:31:17.566+07:00` / `1790058677566`

## Objective

Implement typed normalized-envelope handling, exact network/malformed messages, field errors, authoritative 429 delays, and UC-defined pending-state recovery without automatic POST retries.

## Boundaries

Preserve endpoints, request fields, visual hierarchy, and server authority. Store only the approved pending-registration fields. Do not add dependencies, tests, or test cases.
