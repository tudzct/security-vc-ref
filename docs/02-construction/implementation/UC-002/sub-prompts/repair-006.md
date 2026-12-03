# repair-006 — invalid-request limiter service failures

Run RUN-UC002-002; category security; trigger security_review; SR-UC-002-A10-01; fingerprint `invalid-login-guard-database-error`. The invalid-request guard added in repair-005 queries the database outside the controller's 503 mapping. Apply the same narrow query/connectivity failure mapping there while preserving 429 and unexpected errors. Rebuild backend and record evidence. No API, schema, authentication-policy change or tests.
