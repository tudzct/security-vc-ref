# Repair 006 — resolve uncertain placement immediately

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: flow / flow_review
- Fingerprint: checkout-uncertain-placement-not-reconciled
- Parent prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:c214f656383ef23db1374271318aa4acd827f2464bcf2ead29f8ccba924e13aa`
- Evidence: the placement catch path displays the status-checking message and stores the quote ID but does not initiate a status read until the user clicks or reloads; UC-07 exception E.5 requires loading the original quote.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

On an uncertain placement response, immediately read the original quote through the existing reconciliation function. Preserve the unresolved marker and retry-status action if the read fails. Do not change the backend API or create tests. Build the frontend through Docker.
