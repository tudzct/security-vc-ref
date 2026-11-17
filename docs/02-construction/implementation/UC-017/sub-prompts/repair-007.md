# repair-007 — strictly validate the UC error envelope

Category: flow

Trigger: flow_review

Source revision: `50594612ac111def38bf1530b21e5ac7dfe3ea17`

The API client narrows Axios errors by TypeScript type only and can display or act on malformed response objects. Validate the runtime error envelope before mapping it. Require the exact common keys, `success: false`, matching HTTP status, a known UC-017 code, a parseable timestamp, the account-order review path, and `errors` only for `VALIDATION_ERROR` with known nonempty field arrays. Route malformed envelopes to the existing safe shape-error recovery. Do not change backend errors or success parsing.
