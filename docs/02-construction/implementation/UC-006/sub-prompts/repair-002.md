# UC-006 repair-002 — Empty GET cart query validation

- Run: `RUN-UC006-006`
- Category: `technical`
- Source before: `finalsource_sha256:ece000978696f5e6dcf8f565c5598468c47700fc0b4d4a5fe9f57cc3d96e6d91`
- Model assignment: `gpt-5.6-sol`, medium, standard

## Evidence

Bounded runtime request `GET /api/v1/cart` with no query parameters returns HTTP 400. The global `forbidUnknownValues` validation rejects an instance of the decoration-free `EmptyCartQueryDto`.

## Bounded correction

Remove the empty DTO from this route and explicitly reject any query key in the controller before resolving cart context. Preserve the intended no-query API contract and safe validation envelope. Rebuild and repeat the bounded runtime request.

## Non-goals

Do not change persistence, cookie rules, cart response shape, other routes, security scope, or UI.
