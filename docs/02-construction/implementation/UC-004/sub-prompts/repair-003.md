# Repair 003 — Display catalog labels on filter chips

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: selecting category `Headphones` displays the chip `headphones`, the internal slug, rather than the option's visible catalog name shown in the Figma design.
- Fingerprint: `uc004-filter-chip-displays-slug`.
- Before revision: sha256:0a46338956a54f0b4519ded0a2cf6aebd95b2840455a2ef86369285857c9086e.
- Start: 2026-12-04T00:53:39.763+07:00, epoch milliseconds 1796320419764.

Resolve category, brand and tag chip labels from the already loaded catalog options while retaining slugs in URL, matching and remove actions. Preserve all API and schema behavior. Do not create or run tests.
