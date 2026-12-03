# UC-014 UI mapping and runtime note

- Run: `UC-014-LUNA-MEDIUM-R1`; researcher: `NguyenCaoThiem`.
- Frozen reference dataset: `clicon-v2-2026-12-01`, integrity passed.
- Sole mapping authority used: `docs/00-context/FIGMA-LINK-REVIEW.md`.
- Reference frame: `478:12199` (desktop 1921 × 3632); inspected component nodes: heading `478:14666`, filters `478:15664`, dated product group `478:13344`, Load more `478:18242`.
- Dataset metadata retained: `raw_images_truncated=false`, `svg_assets_truncated=true`. Missing/unavailable catalog images therefore render the accessible neutral placeholder; no asset completeness is inferred from the frame.
- UI mapping follows the immutable UC's title, persisted preference, search, UTC date filter, grouped history cards and pagination. The date label, unavailable-product presentation, and error/reconciliation states are traced to the UC and downstream code; no UC file was changed.
- Runtime fixture contains 21 synthetic history rows across five UTC dates for pagination and visual inspection. The 409 conflict smoke changed only the sole local synthetic `browsing_history_states.revision` row from 4 to 5; browser recovery reloaded page 1.
- The browser viewport override did not reach 390 CSS pixels. The narrower available viewport measured 786 CSS pixels with document width 773 pixels and no horizontal overflow; the run makes no 390px claim.
- Weighted visual inspection is scored in the canonical run. Automated perceptual similarity is unavailable because no deterministic pixel-comparison tool was available.
