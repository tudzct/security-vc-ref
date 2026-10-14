# UC-013 UI reconstruction record

Frozen input: dataset 2026-10-11-003, node 66:5829, manifest checksum sha256:0132afe7a3faa00a8544560e52fe33501583b33e17ab86eb2b59302fff371115. Native viewport 1440 × 1024.

The capture contains a frame and one image-filled rectangle, with no editable nested control tree. Every visually identifiable group was reconstructed as semantic UI: sidebar brand/navigation/logout/profile; top date/bell/search; Goals title; Savings Goal heading/period/achieved amount/target/gauge/caption/adjust; Saving Summary heading/period/legend/chart; expenses heading and six category-card icon/title/amount/adjust groups. Observed runtime synthetic fixture covers all six categories. Structural coverage is 100% of these reviewed visible groups; the capture cannot support an editable-node-level census.

UC-bound navigation, fetching and goal fields are functional. Adjustment and creation affordances are disabled under approved D7. Selectors, historical chart, search and other Figma-only controls do not create new API behavior. The chart alone uses a local reference raster crop; the application page and goal cards are semantic DOM, not a full-page image.

Loading, empty, friendly error and partial saving state are minimal visual inferences using existing card tokens. API values and UTC date period replace Figma sample values; no currency symbol is invented. Runtime profile differs from the Figma example. Similarity evidence: docs/03-audit/UC-013/visual-comparison-first-pass.json; SSIM 0.9092076450767536, threshold 0.90, full 1440×1024 screenshot without value masking.
