# Repair 008 — Preserve invalid recovery-link error semantics

- UC-003 / RUN-UC003-003; flow / flow_review
- Before revision: sha256:4ab55842e3a022fa79e6ef3cf845a5c7c363bdae44c61e24bac45e566254778c
- Fingerprint: long-unknown-recovery-code-validation-envelope
- Evidence: a synthetic 257-character unknown nonempty recovery code returns 400 VALIDATION_ERROR, but UC-003 requires INVALID_RECOVERY_LINK for unknown codes.

Retain the existing 256-character processing bound, but report overlong nonempty recovery codes as the documented invalid-link error rather than a field validation error. Preserve all authorization, thresholds, API fields, schema and other validation. Rebuild backend and repeat only the bounded affected check; no tests or test cases. Append dedicated timing and audit.
