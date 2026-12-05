# repair-008 — Map temporary catalog DNS failure

- Use case: UC-005; run: RUN-UC005-005; category: flow; trigger: runtime.
- Parent prompt: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md.
- Model requested: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Fingerprint: uc005-catalog-dns-temporary-failure-returned-500.
- Source before: sha256:c00d9100c52db3f8d32372b9174207436472ace9f628f962180170496f9f9960.
- Start: 2026-12-04T15:44:00.861+07:00 / 1796373840861.
- Evidence: with the database container stopped, the product-detail API returned 500 INTERNAL_ERROR; a backend-container DNS lookup of database returned EAI_AGAIN. The UC requires 503 CATALOG_UNAVAILABLE for known catalog-service unavailability, and ProductDetailService does not recognize EAI_AGAIN.
- Objective: include the observed temporary DNS failure in the existing safe catalog-unavailable mapping, without changing unrelated errors, API contract, schema, security controls, or UC input. Rebuild Docker backend and repeat bounded outage/recovery checks. No functional tests or test cases.
