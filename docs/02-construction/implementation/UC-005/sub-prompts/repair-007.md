# repair-007 — Style gallery arrows

- Use case: UC-005, run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent prompt: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md.
- Model requested: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Fingerprint: uc005-gallery-arrows-missing-figma-style.
- Source before: sha256:103222ace49098f6ac22758a57c4cd5633f2d9cab61a2b49afec4fbf3f2f0915.
- Start: 2026-12-04T15:08:44.307+07:00 / 1796371724307.
- Evidence: Figma node 394:8951 shows orange circular gallery arrows; docs/05-experiments/UC-005/evidence/RUN-UC005-005/edge-full-page-desktop-zoom33.jpeg shows plain dark arrows. ProductDetailPage has no button styling for these controls.
- Objective: Apply the captured orange circular arrow styling while retaining disabled states, accessible names, image selection, and existing behavior. Do not change APIs, schema, security controls, other UI, or create tests.
