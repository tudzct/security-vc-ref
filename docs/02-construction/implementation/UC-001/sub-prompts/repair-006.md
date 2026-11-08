# repair-006

Repair the evidenced functional-flow defect where invalid registration input returns HTTP 400 with a raw array of framework validation messages instead of the approved business error contract.

Add a focused global ValidationPipe exception factory that converts `class-validator` failures into `AuthError(400)` with code `VALIDATION_ERROR`, exact safe message `Please correct the highlighted fields.`, and a field-name-to-message-array `errors` map. Preserve whitelist/forbid/transform behavior, nested property paths, centralized filtering, all valid-request behavior, public endpoints, and the approved schema. Do not create or run tests. Rebuild/restart with Docker Compose and repeat the invalid-registration smoke request; verify HTTP 400 contains the normalized base envelope plus `code` and field-level `errors`.
