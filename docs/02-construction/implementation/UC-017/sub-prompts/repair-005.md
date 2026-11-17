# repair-005 — strictly validate review success envelopes

Category: flow

Trigger: flow_review

Source revision: `b4259fd9cbbdb2bd0293a0e37c7dd3dc5da450eb`

The first-pass API client validates core review fields but accepts extra envelope/domain keys and does not require the approved success flag or exact success message. Replace the permissive checks with strict GET and POST success-envelope parsers. Require exactly `success`, `message`, and `data`, the approved message for each operation, exact data keys, and exact review keys before the UI can treat a response as confirmed. Keep the existing safe malformed-response path and do not change request behavior or error-envelope handling.
