# Repair 001 — Recognize transient catalog DNS failure

- Run: RUN-UC004-005; category: flow; trigger: runtime.
- Evidence: stopping the Compose database caused the catalog filters endpoint to return 500 instead of the UC-required 503. A bounded TypeORM diagnostic on the same Docker network reproduced `Error` code `EAI_AGAIN` after the database stopped. The database was restored after observation.
- Fingerprint: `uc004-catalog-dns-eai-again-500`.
- Before revision: sha256:8eda12437f5941b2766a41716ac426b031721a845602bde209f0bfd10414478d.
- Start: 2026-12-04T00:47:31.475+07:00, epoch milliseconds 1796320051475.

Classify the evidenced transient DNS failure as catalog unavailability while preserving centralized safe 500 handling for unexpected failures. Preserve validation, API contract, schema and unrelated behavior. Rebuild and verify Docker runtime; do not create or run tests.
