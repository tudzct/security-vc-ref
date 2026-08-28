# Evidence and valid-data coverage

Imported OpenAPI operations often contain placeholders or schema-generated bodies that fail validation. A completed authenticated or ownership track therefore needs representative requests with valid seeded data.

Record a coverage row for each approved operation: discovered, request valid, authentication valid, active rule execution observed, and limitation. Do not count `400` validation responses as coverage of the protected business path. Use the researcher's non-production data and sanitize identifiers.

Persist only the session receipt in Git by default. Raw ZAP sessions and HTML reports remain outside the repository. If a report is intentionally imported, first remove credentials, authorization/cookie headers, tokens, personal data, full account numbers, and sensitive bodies; record its SHA-256 and relative path in the receipt.

Separate scanner observations from researcher triage. A finding may be `open`, `accepted-local-limitation`, `false-positive`, or `needs-review`, but ZAP does not decide accepted risk and the guide does not mutate source.
