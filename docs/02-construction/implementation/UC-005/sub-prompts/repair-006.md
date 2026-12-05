# repair-006 — Keep active gallery thumbnail visible

- Run: RUN-UC005-005; category: flow; trigger: flow_review.
- Parent prompt: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md.
- Fingerprint: uc005-gallery-active-thumbnail-not-scrolled.
- Before: sha256:c45132cd40749ec017dc11c92b574cc1aab5ed6bd5c9ccfaffa067dbde7ee929.
- Start: 2026-12-04T12:33:31.582+07:00 / 1796362411582.
- Evidence: UC-05 alternative flow A.3 requires the selected thumbnail to remain visible after using gallery arrows. ProductDetailPage changes imageIndex in a horizontally scrolling strip but has no scrolling of the selected item into view.
- Objective: When the active image changes, horizontally scroll the thumbnail strip only as needed to keep the selected thumbnail visible. Preserve gallery boundaries and variant reset; do not change API/schema or unrelated behavior. No functional tests or test cases.
