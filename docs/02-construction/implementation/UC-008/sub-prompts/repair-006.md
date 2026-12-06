# Repair 006 — Reject invalid UTC calendar timestamps

UC-008 / RUN-UC008-001. Category flow; trigger flow_review. Model gpt-6.1-terra high standard.

Evidence: tracking.ts time() accepts any Date.parse-valid Z timestamp; Docker Node normalizes 2026-02-30T00:00:00Z to 2026-03-02 instead of rejecting the invalid calendar date. UC-08 requires valid UTC timestamps and rejection of malformed data. Before revision: sha256:edd345d7ba3461151958db37dacc879be320cc144b0386470c98bd803504fa70. Start: 2026-12-06T08:01:00.941+07:00.

Tighten timestamp validation to reject normalized invalid calendar date/time while accepting valid UTC ISO 8601 Z timestamps, including optional fractional seconds. Preserve all other behavior. No tests, API, schema or unrelated changes. Rebuild frontend.
