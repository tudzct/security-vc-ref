## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-011`
- Category / trigger: `flow / runtime`
- Error evidence: live invalid verify request returned a raw validation message array without `VALIDATION_ERROR` or request-field keyed `errors`.
- Error fingerprint: `UC001:validation-envelope-missing-code-field-map`
- Expected behavior: Prompt A/D validation error contract.
- Source revision before repair: `sha256:96b39f676db1b8b5a23babc26fc99f0554caa0b8c2675ee2fedd5fed8e25ae4f`
- Automatic start: `2026-09-22T12:27:27.005+07:00` / `1790054847006`

## Objective

Convert class-validator failures into the approved safe `VALIDATION_ERROR` body with unchanged request-field keys.

## Boundaries

Preserve validation rules and HTTP 400. Do not expose rejected values or targets. Do not create tests or test cases.
