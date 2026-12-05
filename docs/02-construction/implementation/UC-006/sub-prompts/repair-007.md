# Repair 007 — missing cart product image fallback

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: ui / runtime
- Fingerprint: cart-image-404-no-fallback
- Evidence: UC06 requires a neutral placeholder when no usable product image exists. The current cart renders an img without an error handler, and the available UC005 demo image URL returns HTTP 404.
- Source before: sha256:e654c28aa3425144f875835ac4612c2b2e5c700faaacd7fe2332f419323f0cf4
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:25:54.942+07:00 / 1796441154942

Show a neutral accessible placeholder if the selected product image cannot load, retaining the existing safe URL filtering and product name/remove controls. Rebuild and verify; no tests, API or schema changes.
