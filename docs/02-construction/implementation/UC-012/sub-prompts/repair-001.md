# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-012 - Change Password While Signed In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md`
- Repair iteration: `1`
- Category / trigger: `security / security_review`
- Requested model: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: In `AccountSettingsPage.tsx`, the uncertain-response branch awaits `checkSessionAfterUncertainResult()`. That callback increments the shared generation counter, so the outer `finally` condition is false and can leave `submitting=true` after the session check succeeds.
- Error fingerprint: `UC012-UNCERTAIN-SESSION-CHECK-SKIPS-SUBMIT-CLEANUP`
- Unmet requirement: `SR-UC-012-A10-04`
- Source revision before repair: `sha256:a64ceca14a295c31d1afd71dccf580488811f02730b50040f00f7ee9c41432d7`
- Timing start: `2026-10-28T00:53:44.526+07:00` / `1793123624526`

## Objective

Ensure every uncertain-result/session-check path releases the password submission state without weakening stale-response protection or changing the approved behavior.

## Mandatory boundaries

- Make the smallest coherent frontend correction.
- Do not change the API, schema, authorization, rate limiting, validation or navigation semantics.
- Do not retain or replay password values.
- Preserve the immutable first-pass audit.
- Do not create or run tests or test cases.

## Required completion

Inspect the corrected source path, capture the post-repair source revision and timestamp, and append this repair plus the updated current SR assessment to the canonical run JSON.
