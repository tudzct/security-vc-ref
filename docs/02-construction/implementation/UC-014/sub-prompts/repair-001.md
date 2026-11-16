# repair-001 — Backend controller declaration build failure

The Docker backend build for UC-014 fails with TypeScript TS4053 at `BrowsingHistoryController.read`: the inferred public controller return type contains the private `HistoryEntryPayload` interface from `browsing-history.service.ts`, so Nest's declaration build cannot name it.

Make the smallest technical correction in `finalsource/be` so the controller's public declaration no longer exposes the service-private payload type. Preserve all approved UC-014 endpoints, response-envelope behavior, payload fields, status codes, validation, persistence, and runtime logic. Do not change the approved schema, add dependencies, refactor unrelated account/catalog code, or create/run tests. Rerun only the backend Docker build evidence that exposed TS4053.
