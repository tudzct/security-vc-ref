# Repair 009 — revalidate only quote-relevant item values

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: flow / flow_review
- Fingerprint: checkout-quote-rejects-catalog-display-changes
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:1bbc0f5e055a86e9a5f43a1ab8fa55503dcf21e18dedc5a04b094601f91e0b82`
- Evidence: `itemFingerprint` compares product name, options and image URL as well as item IDs, quantities and prices. UC-07 requires an existing quote to retain its original snapshot and return QUOTE_CHANGED for changed pricing, not a changed display name or image.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Compare only identities, quantities and prices when checking quote consistency. Preserve the original order snapshot, current publication/inventory checks, API and ownership. Build the backend through Docker; do not create or run tests.
