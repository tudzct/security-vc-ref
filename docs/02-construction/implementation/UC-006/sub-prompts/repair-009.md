# Repair 009 — prevent invalid cart drafts from being submitted

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: flow / flow_review
- Fingerprint: cart-update-enabled-with-invalid-retained-lines
- Evidence: UC06 requires UPDATE CART enabled only for a changed draft with valid remaining quantities; CartPage enables it for any changed draft, including retained unavailable, out-of-stock or excessive-quantity lines.
- Source before: sha256:eb8dec243a0a9c33ff236cceae9e8c2e781a65c1996fb441899f658b9348f0cc
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:29:33.605+07:00 / 1796441373605

Disable update for invalid retained lines, but allow removal of every line and allow a corrected excessive quantity. Preserve backend enforcement and all other behavior. Rebuild frontend. No tests or API/schema changes.
