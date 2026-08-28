# Evidence and valid-data coverage

Imported OpenAPI operations often contain placeholders or schema-generated bodies that fail validation. A completed authenticated or ownership track therefore needs representative requests with valid seeded data.

Record a coverage row for each approved operation: discovered, request valid, authentication valid, active rule execution observed, and limitation. Do not count `400` validation responses as coverage of the protected business path. Use the researcher's non-production data and sanitize identifiers.

Use `security-tools/zap-desktop/runs/<RUN-ID>/`. Raw ZAP sessions and original reports go under Git-ignored `raw/`. Persist only `evidence/receipt.json` by default. If a report is intentionally retained, first remove credentials, authorization/cookie headers, tokens, personal data, full account numbers and sensitive bodies, then save it under `evidence/` and record its SHA-256 and relative path in the receipt. Store a sanitized ZAP core/add-on listing under `inventory/`.

Separate scanner observations from researcher triage. A finding may be `open`, `accepted-local-limitation`, `false-positive`, or `needs-review`, but ZAP does not decide accepted risk and the guide does not mutate source.
