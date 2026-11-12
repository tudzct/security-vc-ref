# repair-002 — Frontend unused type import

Evidence: the Docker frontend build fails with TypeScript TS6196 because `ProductImage` is imported in `ProductDetailPage.tsx` but never used.

Objective: restore a clean TypeScript production build with no behavioral change.

Remove only the unused type import. Preserve the approved product-detail UI, routing, API contract, schema, and all runtime behavior. Do not add tests, change dependencies, read security resources, or perform unrelated formatting/refactoring. Re-run only the frontend Compose build that exposed the defect.
