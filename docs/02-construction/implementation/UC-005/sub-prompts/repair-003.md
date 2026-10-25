# Repair 003 — UC-005 generated-column foreign key compatibility

## Evidence

Docker runtime failed with MySQL `ER_CANNOT_ADD_FOREIGN` while creating `product_variants`. Database metadata confirmed compatible parent/child storage and ID types. MySQL prohibits `CASCADE` on a foreign key whose child column is the base of a stored generated column; `product_id` is the base of `default_product_marker`.

Researcher TungLamLuu approved this repair in chat on 2026-10-25 after the exact schema change was presented.

## Bounded repair

- Change only the `product_variants.product_id -> products.id` deletion action from `CASCADE` to `RESTRICT` in the migration and matching TypeORM relation metadata.
- Update the approved UC-005 schema artifact in place with amendment provenance.
- Preserve the generated nullable marker, unique default-variant invariant, all other relationships, the public API, and approved UC behavior.
- Do not delete/reset database data or volumes.
- Do not add or run tests or test cases.

## Acceptance evidence

The backend migration completes, all Compose healthchecks pass, and the product-detail API/UI become reachable without weakening the default-variant invariant.
