# repair-001 — Backend declaration build

Evidence: the Docker backend build fails with TypeScript TS4053 at `CatalogController.productDetail` because its inferred public return type exposes private `LabelValue` and `ProductVariant` types from `catalog.service.ts`.

Objective: make the controller method's exported declaration nameable so the NestJS production build succeeds.

Change only the smallest coherent backend surface. Add an explicit public return annotation to `productDetail` while preserving its route, request validation, response payload, service behavior, approved API semantics, and schema. Do not add tests, change dependencies, read security resources, or introduce unrelated refactors. Re-run only the backend Compose build that exposed the defect.
