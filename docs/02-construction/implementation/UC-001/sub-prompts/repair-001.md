# repair-001 — Ensure resend code differs from previous code

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `security` / `security_review`
- Frozen requirement: `SR-UC-001-A04-01` (`SEC-A04-01`, CWE-323)
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:62b37ed7be234791977c6d81626523620b20259806738d70431eca1edd5d354b`

## Evidence and defect

The first-pass audit found that `AuthService.resend()` computes the candidate digest with `codeVersion + 1` and compares it to the stored digest, which was generated with the previous code version. Since the version is part of the HMAC input, this comparison is always different and fails to reject reuse of the previous six-digit code.

## Bounded correction

For each candidate, compute its digest using the prior `codeVersion` and compare that value with the stored digest. Reject a candidate that matches the prior code, then compute and store the accepted candidate digest with the incremented version. Keep the current API, schema, lock, rate-limit and lifecycle behavior unchanged.

## Non-goals

Do not change public contracts, add dependencies, create tests, alter schema, log codes, or change code lifetime/attempt limits.
