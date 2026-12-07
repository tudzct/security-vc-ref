Category: technical
Trigger: runtime

Evidence: A fresh Compose runtime smoke check returned HTTP 401 for unauthenticated GET `/api/v1/account/addresses`, but the response keys included `code`, outside the approved exact error envelope `{ success: false, statusCode, message, timestamp, path }`. The prior repair invocation was stopped before any source mutation after its context attempted a broad filename search; the source revision remains unchanged.

Objective: In the shared HTTP exception filter, emit only the approved safe error envelope while preserving the HTTP status, current safe message selection, timestamp, and request path.

Boundaries: Read only this prompt, the existing approved A-D prompt, non-security run telemetry, the existing run-assignment projection, the neutral Nest backend rules, and `finalsource/be/src/filters/http-exception.filter.ts`. Do not run `rg` or `find` over repository documentation or implementation directories. Do not inspect or search any configuration, suggestion, workflow-state, security-resource, security-scope, or security-assessment files. Edit only `finalsource/be/src/filters/http-exception.filter.ts`; no tests or test cases. Rebuild and verify through the already-authorized Docker Compose runtime: check backend health and repeat the unauthenticated saved-address response-key check. Append the repair telemetry record to the existing non-security run JSON after the source evidence is captured.
