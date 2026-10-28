# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-013 - Manage Saved Billing and Shipping Addresses`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md`
- Repair ID: `repair-002`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: `finalsource/fe/src/pages/CheckoutPage.tsx — react-hooks/exhaustive-deps reports billing, contact, different, notes and shipping missing from quote effect dependencies`
- Error fingerprint: `fe-checkout-quote-effect-missing-dependencies`
- Requirement IDs: none; technical repair only
- Source revision before repair: `sha256:a774d2e6b18f8df091365ba9047747aadfe9a5dca36b41fc407063e5ce4fac46`
- Start: `2026-10-28T11:08:18.299+07:00` / `1793160498299`

## Objective

Declare every state value read by the quote effect in its dependency list so a saved-address copy reliably participates in quote invalidation and recreation.

## Boundaries

- Do not change quote payloads, debounce duration, checkout behavior, saved-address mapping, API/schema, validation or security policy.
- Do not touch unrelated legacy lint findings.
- Do not create or run tests or test cases.

## Required completion

Run ESLint only for the affected file, capture the resulting source hash and automatic end timestamp, then append repair telemetry without altering frozen first-pass security.
