# Repair 001 — validate write results

- UC/run: UC-007 / RUN-UC007-001
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Category/trigger: security / security_review
- Requirement: SR-UC-007-A10-01
- Fingerprint: checkout-transaction-unchecked-write-results
- Before revision: `sha256:8e67f2dd2cd79c4f383aab3e8f87299afa7535059a77f84229fbc3139fb76bef`
- Evidence: `checkout.service.ts` executes inventory, order and cart mutations without checking affected-row results.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Check the relevant database mutation results and abort the transaction when an expected row count is missing or incorrect. Preserve existing contracts, ownership and schema; do not create or run tests. Rebuild through Docker and append measured repair evidence to the run audit.
