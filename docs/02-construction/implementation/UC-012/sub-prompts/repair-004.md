# repair-004 — Publish the change-password OpenAPI contract

Fix the runtime OpenAPI defect for `POST /api/v1/auth/change-password`: `/docs-json` currently reports no `requestBody` and only response 200 because the controller intentionally accepts `unknown` to preserve the UC-required authentication/rate-limit/validation ordering.

Add an explicit Swagger `ApiBody` schema with exactly the three required string fields and no additional properties. Document the already implemented 400, 401, 429, 500 and 503 response statuses alongside 200. Do not change validation timing, request parsing, response envelopes, service behavior, schema, frontend behavior or any endpoint path. Rebuild/restart the backend and verify the OpenAPI operation exposes the body and status set. Do not create or run tests.
