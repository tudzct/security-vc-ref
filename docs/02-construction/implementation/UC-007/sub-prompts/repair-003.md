# Repair 003 — compare quoted items by value

- UC/run: UC-007 / RUN-UC007-001
- Parent prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Category/trigger: flow / runtime
- Fingerprint: checkout-unchanged-quote-json-key-order
- Before revision: `sha256:e7469e1b70787f679c0f9a3044f3605afc478a404e9032ad2556ab35065ccc14`
- Evidence: a valid unchanged cart was quoted READY, then first placement returned HTTP 409 `QUOTE_CHANGED`; MySQL JSON storage normalizes object key ordering while the service compares serialized objects.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Compare the item snapshot and current items by typed field values in stable order, preserving all existing checks and requiring deliberate acceptance of changed quotes. Do not alter business rules, schema, authorization or API. Rebuild Docker and repeat the bounded runtime smoke check. Do not create or run functional tests.
