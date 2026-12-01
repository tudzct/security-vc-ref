# repair-003 — Record UC-001 security outcomes without sensitive data

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `security` / `security_review`
- Frozen requirement: `SR-UC-001-A09-03` (`SEC-A09-03`, CWE-778)
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:369026c0275cfd037640e89d7af70863428a5572ccb950c3549e7a2849164917`

## Evidence and defect

The first-pass audit found no security-relevant success/failure event logging in registration, verification, resend or request throttling. The service only logs a fixed cleanup warning.

## Bounded correction

Add structured outcome events for the three public auth operations and for rate-limit admission/rejection. Log only static operation/action, outcome and HTTP status. Never log request bodies, identifiers, email, IP, credentials, codes, SMTP content, exception details or stack traces.

## Non-goals

Do not add storage or a new dependency. Do not change API behavior, schema or attempt/rate-limit decisions. Do not create tests.
