# repair-002 — Reject malformed saved receipt snapshots

Observed evidence: the order-details service validates arithmetic and coarse tracking state but can return malformed saved addresses, item identifiers/options, an impossible expected-delivery date, or invalid fixed order fields. UC-016 requires a 503 response when required order or fulfillment data is inconsistent.

Validate the complete saved receipt boundary before projection. Require the fixed order lifecycle values, valid UUID identifiers, nonempty item names, the declared four nullable option strings, all eight address keys, a nonempty saved contact, a real calendar date when an estimate exists, and valid UUID activity IDs. Preserve null for optional category/image/notes and keep all endpoints, schema and UI unchanged. Rebuild the backend through Docker Compose and repeat the bounded runtime checks. Do not create or run tests or test cases.
