# repair-002 — Hook cleanup lint

Category: technical. Trigger: lint. Fingerprint: useChat-cleanup-ref-increment.
Before: sha256:b27015a823c3010e06b9191c2fb3729c5d9adea263e5686983ac454911d5d041
Evidence: docs/03-audit/UC-09/fe-lint.json reports two react-hooks/exhaustive-deps warnings for ref reads in cleanup.

Bind generation tickets inside the effect and invalidate using that ticket on cleanup. Preserve cancellation, stale-completion fencing, access isolation, source prompt, schema and APIs. No rule suppression, dependency or tests. Rerun FE lint in the existing read-only-source audit container and rebuild frontend. Append dedicated timing/evidence to canonical run; preserve first-pass.
