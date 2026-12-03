# repair-002 — authentication database failure handling

Run: RUN-UC002-002; category: security; trigger: security_review; requirement: SR-UC-002-A10-01; fingerprint: `auth-database-errors-not-mapped-to-503`. Model requested: gpt-6.1-terra, high, standard; effective telemetry unavailable.

Evidence: login and session database calls propagate database query failures to the generic HTTP filter as 500; UC-02 specifies 503 AUTH_SERVICE_UNAVAILABLE for service unavailability. Apply a narrow mapping of known TypeORM query failures to the approved safe 503 while retaining intentional HTTP exceptions and unexpected 500s. Do not alter schema, authentication policy, other endpoints or frozen first-pass results. Rebuild backend and append timed audit evidence; do not create tests.
