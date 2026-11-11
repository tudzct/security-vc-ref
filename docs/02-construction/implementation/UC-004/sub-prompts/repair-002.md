# repair-002 — Make inferred catalog response types nameable

Observed evidence: after repair-001 removed the seed tuple errors, the Docker backend build reaches the catalog controller and fails only with two `TS4053` declaration-emission errors. The exported controller methods infer return types containing `CatalogOption` and `ProductCard`, but those interfaces are private to `catalog.service.ts` and therefore cannot be named in generated declarations.

Repair this compile defect by exporting the two existing response-shape interfaces from `catalog.service.ts`. Do not change fields, controller behavior, API envelopes, schema, queries, or other source. Re-run the Docker backend build that exposed the defect. Do not create or run tests.
