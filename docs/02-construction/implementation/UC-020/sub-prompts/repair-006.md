# Repair 006 — Separate sidebar gallery assets

## Evidence

Visual review found that the eight sidebar gallery records reuse the article-cover URLs. The frozen Figma capture for node `494:17620` shows a distinct thumbnail gallery, so the generated sidebar incorrectly repeats article imagery.

## AI repair prompt

Give the eight sidebar gallery records their own static image assets from the verified Figma dataset for node `494:17620`; do not reuse article cover paths. Use the distinct dataset assets raw-002, raw-011, raw-003, raw-005, raw-004, raw-008, raw-007 and raw-001 in display order. Preserve source formats, add accurate descriptive alt text, and update the approved migration seed. Keep article records, routes, schema, API behavior and authorization unchanged. Rebuild the FE/BE Compose runtime and confirm the metadata endpoint and the visible sidebar gallery. Do not create or run tests.
