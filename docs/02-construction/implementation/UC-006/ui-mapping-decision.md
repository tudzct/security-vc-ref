# UC-006 UI Mapping and Inference

## Frozen reference

- Dataset: `clicon-v2-2026-12-01`
- Node: `493:14954`
- Snapshot: `resource/figma-design-dataset/clicon-v2-2026-12-01/nodes/493-14954`
- Integrity: checksum-valid; inherited asset-capture truncation flags remain visible.
- Scope: one 1920 × 1504 desktop cart frame. No mobile layout or additional Figma states are asserted.

## Direct mappings

The cart table, product/price/quantity/subtotal columns, remove control, quantity stepper, `RETURN TO SHOP`, `UPDATE CART`, `Card Totals`, coupon panel, checkout integration point, shared header cart icon/count, breadcrumb, and shared footer map to the corresponding captured elements. The existing screenshot establishes visual layout and styling only; UC-006 defines behavior and API semantics.

## UC-defined supplements and visual inference

The frame does not depict empty, loading, error, unavailable-line, dirty-draft, stale-revision, service-failure, or price-change states. Those states are implemented from UC-006 and styled with the frame's typography, colors, borders, and spacing. The inferred choices are:

- Selected variant options appear beneath each product name so distinct variants remain recognizable.
- Empty, unavailable, loading, and error feedback stays within the table/card hierarchy and uses the existing text colors and borders.
- Shipping and tax display `Calculated at checkout`; discount remains zero; totals are labeled as estimates.
- Coupon and checkout controls remain visibly disabled with their documented availability explanations.
- The screenshot's sample quantity/subtotal mismatch is corrected using current unit price × quantity.
- Responsive behavior is limited to the implemented layout adapting to available width; no unrecorded Figma mobile design is claimed.

These are AI visual inferences for project-specified states, not separate Figma matches or researcher-approved behavioral changes. Runtime screenshot review remains pending the Docker run gate.
