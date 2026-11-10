# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-007 - Checkout and Place Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID: `repair-002`
- Category / trigger: `flow / runtime`
- Model: requested `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Evidence: a valid same-address quote payload returned HTTP 400 with `shippingAddressWhenSame must be one of the following values`.
- Error fingerprint: `runtime:create-quote:false-shipping:synthetic-property-validation`
- Source revision before: `c53be3a992b8c81781c5378372acfbb6b59ab7c0fb74b750b026fa76cb732e64`
- Start: `2026-10-25T21:31:40.756+07:00 / 1792938700757`

## Objective

Remove only the synthetic-property validator that rejects the approved same-address request. Retain service-side enforcement that `shippingAddress` is null when the toggle is false and complete when true.

## Non-goals

No schema, API, ownership, pricing, UI, dependency, test, or Prompt E change.
