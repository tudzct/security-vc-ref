# repair-002 — Color swatches

- Run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md
- Fingerprint: uc005-color-swatches-rendered-as-select.
- Before: sha256:7a55499ec496447e6ee759783c8a98511f1ad6bb7c493bab95388a6ece425524.
- Start: 2026-12-04T12:12:25.186+07:00 / 1796361145186.
- Evidence: UC-05 specifies accessible color swatches, but ProductDetailPage renders all four dimensions as select controls; the runtime UI showed Color as a dropdown.
- Objective: Render actual color values as accessible swatch controls with selected state and a neutral fallback for missing/invalid colorHex. Preserve selection/URL behavior and other dimensions.
- No changes to schema, API, authorization, unrelated elements or Prompt E. Do not create or run tests or test cases.
