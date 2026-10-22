# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md / Approved`
- Repair iteration: `4`
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-002/sub-prompts/repair-004.md`
- Category / trigger: `UI / UI_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable, unavailable / medium / standard`
- Error source: `UI REVIEW at the frozen 1920 x 1468 reference viewport`
- Error evidence: `The runtime Sign In main region uses the shared 796px minimum height and produces a 1558px full-page capture, while the frozen 1920 x 1468 Figma reference places the same 424px card at the matching top offset but begins the footer about 92px earlier.`
- Error fingerprint: `UC002-UI-SIGNIN-MAIN-HEIGHT-092PX`
- Expected behavior / unmet requirement IDs: `Prompt B frozen node 429:7940; 100% visible-node coverage and deterministic screenshot similarity target >= 0.90`
- Source revision before repair: `sha256:b742ca969aac73776c6530c91ca15047d04730133a6c2348551978f52c8f3c42`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-20T00:07:15.506+07:00 / 1792429635506`

## Objective

Match the frozen Sign In page height by applying the reference main-region minimum height only to Sign In, preserving the card dimensions, its 100px top offset, all shared header/footer content, responsive behavior, and other authentication pages.

## Mandatory boundaries

- Make the smallest coherent source correction for this evidenced UI mismatch only.
- Scope the height override to Sign In; do not alter Sign Up, Email Verification, account, or recovery page layout.
- MUST NOT change approved business behavior, API contracts, database schema, authentication/authorization, security controls, dependencies, or assets.
- MUST NOT create or run tests or test cases.

## Required completion

Rebuild the frontend through Docker Compose v2, render `/sign-in` at 1920 x 1468, compare it with frozen node `429:7940`, and report the resulting structural/visual evidence and source revision.
