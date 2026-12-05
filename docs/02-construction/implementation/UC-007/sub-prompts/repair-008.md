# Repair 008 — show the correct confirmation action

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: flow / flow_review
- Fingerprint: checkout-confirmation-signed-in-dashboard-missing
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:85e5adba32da085e4017a0d3905303af56f900909e98e2ab6d3a552a72021050`
- Evidence: `CheckoutSuccessPage` always renders the guest shopping action, while UC-07 requires the dashboard action for signed-in customers.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Use the existing session endpoint to choose the UC-specified dashboard or guest action. Keep the checkout ownership mechanism independent of the account session. Build the frontend through Docker; do not create or run tests.
