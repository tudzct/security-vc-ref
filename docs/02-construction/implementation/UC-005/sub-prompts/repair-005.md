# repair-005 — Recommendation card images

- Run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent prompt: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md.
- Fingerprint: uc005-recommendation-card-images-omitted.
- Before: sha256:839b98a8fcce50f21b70fb5edf3717ff201718f28ac0289886b11af4a0b75fbc.
- Start: 2026-12-04T12:24:07.349+07:00 / 1796361847349.
- Evidence: the frozen Figma frame contains a product image in each recommendation card; Recommendations renders only name and price despite receiving imageUrl from the UC-04 card summary.
- Objective: Render an appropriate image or neutral fallback with each real recommendation; retain safe URL restrictions and current navigation. Do not fabricate recommendations or change API/schema/security. No tests or test cases.
