# repair-001 — Restore exhaustive BlogBody block narrowing

The Docker Compose frontend build for UC-020 fails in `finalsource/fe/src/components/blog/BlogBody.tsx` with TypeScript `TS2339` errors because the final render branch can still be a combined `paragraph | heading` union and therefore is not proven to contain `url`, `alt`, or `caption`.

Make the smallest technical correction in `BlogBody.tsx`: split paragraph and heading into separately discriminated branches (or use an equivalent exhaustive switch) so TypeScript narrows the remaining final branch to the `image` variant. Preserve the approved body rendering, order, styling, API types, and all other behavior. Do not change the public API, schema, design, dependencies, or unrelated files. Do not create or run tests. Re-run the Docker Compose frontend build and require it to pass this compilation point.
