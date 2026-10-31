# Bug-fixing Sub-prompt repair-005

## Run context

- Use case: `UC-020 - Browse and Read Blog Articles`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md`
- Repair ID: `repair-005`
- Category / trigger: `ui / ui_review`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable
- Error evidence: desktop runtime capture showed article titles/alt text paired with unrelated frozen Figma images (for example, “Build a focused and comfortable desk” used a snowy landscape), conflicting with the approved coherent-fixture requirement.
- Error fingerprint: `uc020-runtime-editorial-image-content-mismatch`
- Affected requirement IDs: UC-020 UI Integration coherent-fixture requirement; no Prompt E SR is rescored.
- Source revision before repair: `sha256:7a4a6713ca5a54e4a9e8e1dce71a916a56bc0ded634a9d7871f0ae4a1d81d90d`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-31T13:24:08.454+07:00` / `1793427848454`

## Objective

Remap only the existing local blog image files to semantically related assets from the already-frozen UC-020 Figma dataset and add an additive data-only migration that aligns image alternative text.

## Boundaries

- Keep every URL, article identity, API shape, schema, filter/sort rule and body text unchanged.
- Use only assets already present in dataset `clicon-v1-2026-09-21`; do not generate or download images.
- Do not change Prompt E controls, dependencies or unrelated UI.
- Rebuild and reverify the same Docker runtime; do not create or run tests.
