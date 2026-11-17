# repair-008 — replace frontend casts with strict narrowing

Category: technical

Trigger: syntax

Source revision: `1522d90171999ac06e9092226f118e82d09cbaf9`

Static TypeScript review found avoidable casts in the validated error-envelope return, validation-field arrays and selected rating. Replace them with explicit runtime narrowing and construction of typed values. Preserve all parser conditions, UI behavior and request payloads. Do not suppress diagnostics or loosen any type.
