# Repair 007 — Count recovery requests before DTO validation

- UC-003 / RUN-UC003-003; security / security_review; SR-UC-003-A07-03
- Before revision: sha256:f4a0e6ae0ede603326d0ef3be27e41786188588d785bef808fc656cf273dee02
- Fingerprint: recovery-rate-limit-after-dto-validation
- Evidence: service-side limiter is reached only after the global DTO pipe; invalid JSON bodies bypass the approved per-IP submission limit.

Apply the existing approved 5-per-15-minute scopes before DTO validation for JSON recovery requests; use normalized email bucket when an email is available and IP bucket for all submissions. Retain media-type handling, uniform account behavior, Retry-After, transactional bucket locking, and security event logging. Do not change schema or thresholds. Rebuild and verify bounded evidence; do not create tests. Append dedicated timing/audit and preserve first-pass.
