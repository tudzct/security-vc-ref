# Bug-fixing Sub-prompt — repair-001

Use case: UC-18 End a Session for Everyone.
Parent: docs/02-construction/coding-prompts/UC-18-security-coding-prompt.md.
Category/trigger: security / security_review.
Requested model: gpt-6.1-sol, high, standard; effective telemetry unavailable.
Error fingerprint: uc18-ended-internal-auth-outcome-log-missing.
Evidence: finalsource/be/src/modules/sessions/recording-internal.controller.ts ended() authenticates an opaque service token but has no accepted/rejected authentication event; first_pass_security SR-UC-18-A09-02 is unmet.
Source before: sha256:c4dd5539190ebe932a740217a7fef621e61d3372ffb6b59c19cbe331edcb7b7c.
Automatic start: 2026-10-31T02:11:12.512+07:00 / 1793387472512.

Add bounded metadata-only accepted/rejected authentication logs for this method using existing Logger and opaque_service_token scheme. Preserve authorization, endpoint contract, schema and behavior. No unrelated refactor, source changes or tests/test cases. Inspect source and run affected backend lint/build. Capture dedicated end timestamp after permitted checks, append audit and preserve immutable first-pass snapshot. Maximum repair cap remains10.
