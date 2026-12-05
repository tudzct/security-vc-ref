# Repair 001 — cart price type compilation

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: technical / compile
- Fingerprint: cart-price-row-date-union-TS2345
- Evidence: Docker backend build reports TS2345 at cart.service.ts lines 62–63: Row values may be Date but cents accepts only string, number or null.
- Source before: sha256:28a448b492d234eaf5c57702e10999f81c068c61912b544a59da0f9457ba5c35
- Requested model: gpt-6.1-terra, high, standard; effective runner telemetry unavailable.
- Start: 2026-12-05T10:12:15.361+07:00 / 1796440335361

Correct the cart row type to accurately express that the database timestamps and scalar fields can be read by this service while keeping price conversion type-safe. Make the smallest coherent correction, then rerun the backend Docker build. Preserve the API, schema, authorization and security controls. Do not create or run tests.
