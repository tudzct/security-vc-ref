# Repair 001: frontend TypeScript compile error

- Run: RUN-UC001-001; category: technical; trigger: compile.
- Evidence: Docker frontend build reports `src/api/registration.ts(27,22): error TS18046: 'data' is of type 'unknown'`.
- Fingerprint: `frontend-registration-failure-unknown-narrowing-TS18046`.
- Source before: `sha256:09612ad0b15d41c90194ac3708b903eeca5173ccde0e11aa88f3a011b480a415`.
- Requested model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-02T23:16:57.660+07:00 / 1796228217661; system_timestamp_delta.

Narrow the response payload to a non-null object before inspecting its message. Preserve the existing API and error behavior. Do not change unrelated source or generate tests.
