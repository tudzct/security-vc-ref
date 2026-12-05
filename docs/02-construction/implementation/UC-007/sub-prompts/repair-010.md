# Repair 010 — provide cart recovery after checkout rejection

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: flow / flow_review
- Fingerprint: checkout-rejection-missing-cart-recovery-link
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:9200177df4fad2f142fb7cba6585ef9f72c52fc0a1d2ab885431c48d476bdf70`
- Evidence: checkout renders rejection messages but provides no `Review cart` link for stale cart, unavailable variant or insufficient stock; UC-07 E.1, E.3 and E.4 require a path to `/cart`.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Show a cart review link for the specified cart and inventory rejection messages. Preserve entered values, backend behavior and all API contracts. Build frontend through Docker. Do not create or run tests.
