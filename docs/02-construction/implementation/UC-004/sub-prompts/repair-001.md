# repair-001 — Correct catalog seed tuple typing

Observed evidence: the Docker backend build fails with 116 `TS2322` errors in `1794326400000-create-catalog-browse-schema.ts`; every `SeedProduct` row is shifted after `brandId` because the tuple type omits the nullable numeric `rating` element and assigns incompatible types to later positions.

Repair the single compile defect by making `SeedProduct` exactly match the already-approved seed row and destructuring order: five identity/display strings, price string, nullable comparison-price string, numeric category and brand IDs, nullable numeric rating, numeric review count, nullable badge string, numeric popularity, numeric publication day, and numeric tag IDs. Do not alter seed values, schema, API behavior, migration operations, or any other source. Re-run the Docker Compose build that exposed the defect and retain bounded compile evidence. Do not create or run tests.
