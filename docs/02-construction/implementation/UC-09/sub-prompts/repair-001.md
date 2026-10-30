# repair-001 — Chat command key entropy

Category: security. Trigger: security_review. Fingerprint: chat-command-key-uuid122-below128.

Approved parent: docs/02-construction/coding-prompts/UC-09-security-coding-prompt.md.
Requirement: SR-UC-09-A04-04. Before source revision: sha256:52c44d1f4764c09524fc5b83f8271d14c034dace51e542be9c403d041c6b5f0e.
Evidence: docs/03-audit/UC-09/source-review.json and useChat.ts intent generation use crypto.randomUUID(), leaving 122 random bits.

Replace only the new chat intent key generator with 32 CSPRNG bytes encoded losslessly as hex. Preserve the opaque Idempotency-Key wire format, stable uncertain-result retries, body/state behavior, public UUID resource identifiers, authorization and approved schema. Use existing browser crypto; no dependencies or tests. Rebuild the affected frontend and inspect the explicit byte generation and full output. Append dedicated timing/model/evidence to the canonical audit; never alter first_pass_security.
