# Repair 002 — Tracking unavailable message

UC-008 / RUN-UC008-001. Category flow; trigger flow_review. Model gpt-6.1-terra high standard.

Evidence: tracking.service.ts raises TRACKING_UNAVAILABLE with the UC 503 message, but http-exception.filter.ts replaces it with the generic 500 message because its safe-code allowlist omits TRACKING_UNAVAILABLE. Before revision: sha256:58c2b43af5eb55fdc5a006c5ded03e6c6b53276a295a6a368bec9d45b2d24ab5. Start: 2026-12-06T00:06:27.661+07:00.

Permit only the UC-defined safe 503 message through the central filter. Do not expose arbitrary exception messages or modify schemas, authorization, other API contracts, or tests. Rebuild backend and record outcome.
