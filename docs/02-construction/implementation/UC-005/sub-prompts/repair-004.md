# repair-004 — Product page top spacing

- Run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent prompt: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md.
- Fingerprint: uc005-product-page-excessive-top-padding.
- Before: sha256:e32f8a8080d7244789a7417112ac7ad2a35fbaef36869f3f3e28ae1a439b792e.
- Start: 2026-12-04T12:22:35.846+07:00 / 1796361755847.
- Evidence: Edge screenshot showed a large blank area between the navigation and product breadcrumb; the frozen Figma frame places the breadcrumb directly under navigation. AppShell applies 100px top padding to product routes.
- Objective: Reduce the product route's top padding to the captured hierarchy without altering other routes. Preserve functional navigation, data and security controls. No tests or test cases.
