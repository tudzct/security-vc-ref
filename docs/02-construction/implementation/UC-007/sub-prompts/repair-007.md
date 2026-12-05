# Repair 007 — refresh expired or changed quotes

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: flow / flow_review
- Fingerprint: checkout-quote-rejection-no-refresh
- Parent prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:85e5adba32da085e4017a0d3905303af56f900909e98e2ab6d3a552a72021050`
- Evidence: the placement error handler clears the quote on QUOTE_EXPIRED or QUOTE_CHANGED but changes no input dependency, so it does not request the replacement mandated by UC-07 E.3.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Trigger a fresh quote after a definite QUOTE_EXPIRED or QUOTE_CHANGED response, preserving form values and requiring a new explicit order click. Do not change backend API, authentication or schema. Build the frontend through Docker; do not create or run tests.

## Outcome

No source change: the existing `pending` state changes from quote ID to null in the rejection path, and `pending` is already a dependency of the quote-generation effect. The proposed missing dependency was therefore not established; runtime confirmation remains pending.
