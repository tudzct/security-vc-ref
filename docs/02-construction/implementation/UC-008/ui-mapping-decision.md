# UC-008 UI reconstruction record

Status: Draft; generated from the immutable UC and frozen dataset. This is an AI traceability record, not a researcher approval gate.

## Frozen visual evidence

- Dataset: `clicon-v2-2026-12-01`; checksum-valid; manifest SHA-256 `a50007295376ea54b1ce304c5b535aead538e803e00bf65f7e631a849ea53505`.
- Lookup frame: node `418:10475`, 1920 × 1264; asset-map SHA-256 `4aeb6b3bb6757af3120244875c815f0aed7ec3431e8cc433a9cf4e4c90e7b6a2`.
- Result frame: node `418:11361`, 1920 × 1704; asset-map SHA-256 `21ed046e7815721b7e0efc07987aef3114b79039e8ae950680b2be6cb3edadce`.
- Both frames report `capture_status: complete`, `raw_images_truncated: false`, and inherited `svg_assets_truncated: true`; the limitation remains visible and missing SVG assets must not be guessed.

## Reconstruction and discrepancy decisions

- Rebuild the shared Clicon header, navigation, breadcrumbs, content, and footer from each complete visible frame. Keep the lookup inputs in two columns on desktop and the centered tracking summary, four-stage progress, and newest-first activity list on the result frame.
- The lookup-frame copy claims an order ID was emailed. The UC explicitly says no confirmation email is sent; use the UC-specified order-number and checkout-email instructions.
- The result-frame sample shows Packaging progress together with a delivered event and an invalid `2:61 PM` time. These are sample inconsistencies; render only coherent persisted fulfillment data and valid timestamps.
- The UC requires refresh, track-another, loading, validation, and recovery behavior not depicted in the captured frames. Add only the smallest accessible controls/states needed to satisfy those UC flows, using the captured hierarchy and tokens.
- Figma-only search, compare, support, help, social, language/currency, and footer controls remain visual-only unless an existing route/API already supports them. Do not add navigation or endpoints for them.
- UC-07 creates the initial order and context. UC-08 adds no order mutation, carrier integration, timer-driven status change, shipment event fabrication, or public status-update API.
