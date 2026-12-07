Category: technical
Trigger: runtime

Evidence: The Docker runtime is healthy. An unauthenticated GET to `/api/v1/account/addresses` returned HTTP 401, but the JSON keys were `code`, `message`, `path`, `statusCode`, `success`, and `timestamp`. The approved centralized error contract is exactly `{ success: false, statusCode, message, timestamp, path }`; `code` and other extras violate that runtime response shape.

Objective: Update the shared HTTP exception filter to emit only the approved safe error envelope while preserving the HTTP status, existing safe message selection, timestamp, and request path.

Boundaries: Edit only `finalsource/be/src/filters/http-exception.filter.ts`. Do not change endpoint behavior, authorization, status codes, or the success interceptor. Do not inspect configuration/workflow-state/security-resource inputs, create or run tests, or perform security assessment. Rebuild/restart with the authorized Docker Compose runtime and repeat only the health and unauthenticated saved-address response checks.
