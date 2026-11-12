# UC-005 UI Reconstruction Record

- Dataset: `clicon-v1-2026-09-21`
- Node: `394:8951`
- Manifest checksum: `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Frozen frame: `Clicon node 394:8951` at 1920 × 2434
- Status: AI reconstruction record; no researcher approval gate

## Observed contract

Reconstruct the complete visible desktop frame: shared header/navigation, breadcrumb, two-column gallery and product-detail region, rating and metadata, price and discount, color and select controls, quantity and action row, sharing row, checkout-assurance panel, four information tabs with Description open, four three-card product-link groups, and the shared footer. Preserve Public Sans typography, orange `#FA8232` actions, blue `#2DA5F3` prices, light `#E4E7E9` borders, spacing, hierarchy, imagery, and icons from the frozen local assets.

## Required visual inferences

- The frozen frame shows only the Description tab open. Render Additional information and Specification in the same bordered panel, heading, spacing, and label/value-row language as the observed Description panel. Their content comes only from the UC payload.
- Keep the Review tab visible to match the frame, but disable it with a concise scope explanation because individual review reading/submission belongs to another UC. Keep the product-level rating summary visible.
- When a complete option combination has no returned variant, retain the observed control positions and replace stale variant-specific price/SKU/availability/quantity content with the UC message and disabled action state. Do not invent a modal or separate screen.
- Use the same frame tokens for product-not-found, variant-error, loading, retry, missing-image, and empty-optional-content states within the product-detail content region. Do not invent a mobile layout or navigation/API for Figma-only controls.

## Data normalization

Do not reproduce inconsistent sample values from the frame. Populate coherent catalog values, calculate the documented discount, correct the sample storage typo through actual data, and use actual brand/category headings while preserving the visual structure.
