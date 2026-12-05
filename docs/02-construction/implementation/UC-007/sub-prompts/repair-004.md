# Repair 004 — Secure cookie behind the configured proxy

- UC/run: UC-007 / RUN-UC007-001
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Category/trigger: security / security_review
- Requirement: SR-UC-007-A02-01
- Fingerprint: checkout-https-proxy-cookie-secure
- Before revision: `sha256:c747157c65944db8d5eaaa1c923b60e8e2f2d8d6ec23cefa9dbd3a4cc32092f7`
- Evidence: the nginx proxy supplies the request scheme in `X-Forwarded-Proto`, while cookie writers use `req.secure` and Express has no configured proxy trust; HTTPS through the proxy can omit the Secure attribute.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Ensure the Secure attribute is set when the direct request or configured nginx proxy indicates HTTPS. Preserve HTTP development behavior, browser ownership and cookie lifetime. Rebuild through Docker and collect bounded configuration evidence. Do not create or run tests.
