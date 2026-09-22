## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-009`
- Category / trigger: `flow / flow_review`
- Error evidence: the approved startup/hourly pending-registration cleanup operation is absent from the generated backend.
- Error fingerprint: `UC001:missing-startup-hourly-pending-cleanup`
- Expected behavior: immutable UC cleanup checkpoint and approved schema retention contract.
- Source revision before repair: `sha256:9f5bda753d7ba5117367b0787e37eaba74990adc1a87608d41118c27f320f848`
- Automatic start: `2026-09-22T12:20:50.279+07:00` / `1790054450279`

## Objective

Run idempotent cleanup at startup and hourly: erase secrets and invalidate expired pending records, then delete terminal metadata only when its approved cleanup deadline has passed.

## Boundaries

Use the approved entity/schema without migrations or new dependencies. Never alter active customers. Do not create tests or test cases.
