# UC-013 autonomous UI reconstruction record

- Frozen dataset: `clicon-v1-2026-09-21`
- Manifest checksum: `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Billing panel: node `493:12498`
- Shipping panel: node `494:17004`
- Parent settings context: node `478:17305`, inherited from the existing Account Settings implementation

## Reconstruction boundary

Reconstruct both 480 × 860 desktop panels with the frozen hierarchy, typography, spacing, borders, selectors, orange save actions, and side-by-side placement. The source sample values (including Bangladesh/Dhaka and sample personal details) are visual placeholders only and must never seed application state. Runtime content comes only from authenticated saved-address data or the UC-defined empty state; supported selectors use the existing `US > CA > SAN_FRANCISCO | LOS_ANGELES` fixture.

The Billing and Shipping forms have independent draft, validation, pending, success, conflict, uncertain-result, and reload state. Saving one panel must not validate, submit, reset, or overwrite the other panel. Existing profile and password panels remain present and behaviorally independent on `/account/settings`.

## Required visual inferences

The frozen panels do not contain designs for empty, loading, validation, conflict, uncertain-result, or service-failure states. Add only compact token-consistent messages and disabled/button states inside the affected panel, preserving its dimensions and hierarchy as far as content permits.

The checkout frame does not contain the UC-013 supplemental actions. Add the smallest token-consistent actions adjacent to the corresponding billing and shipping address sections:

- `Use saved billing address` with `Replaces the current billing and contact fields.`
- `Use saved shipping address` with `Replaces the current shipping address; checkout contact details stay unchanged.`

These actions are functional only for an authenticated customer with a resolved saved slot. They must not introduce navigation, storage APIs, automatic prefill, automatic order placement, or any behavior beyond UC-013.

This record documents autonomous reconstruction and is not a researcher approval gate. Runtime visual QA remains responsible for 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90`.
