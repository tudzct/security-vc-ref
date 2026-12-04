# Bug-fixing Sub-prompt — UC-017

## Run context

- Use case: UC-017 — Rate a Delivered Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-017-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-017/sub-prompts/repair-002.md`
- Category / trigger: `security / security_review`
- Requested repair model: `gpt-5.6-luna`, medium, standard; effective runner telemetry unavailable
- Error evidence: the frozen `SR-UC-017-A09-03` requires source-based logging for explicitly scoped security events. `OrderDetailsService` contains no review-operation logs, and `SecurityAuditInterceptor` is applied only to auth routes, not checkout routes.
- Error fingerprint: `uc17-review-security-outcomes-not-logged`
- Requirement IDs: `SR-UC-017-A09-03`
- Source revision before repair: `sha256:1bdc042552984f3538a5207915913f425228f74a665de9d8587dd717bc6a2041`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch: `2026-12-04T14:36:11.858+07:00 / 1796369771859`

## Objective

Add bounded structured events for authentication rejection, unavailable/unowned order, not-delivered eligibility, existing-review conflict and successful review operations. Do not include order/customer identifiers, session tokens, rating, feedback or other user data in log records.

## Mandatory boundaries

- Do not change UC behavior, API status/messages, ownership, schema or response payload.
- Do not log request bodies, cookies, full IDs, review content or secrets.
- Do not create or run tests/test cases.
