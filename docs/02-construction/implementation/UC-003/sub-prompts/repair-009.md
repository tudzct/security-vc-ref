# Repair 009 — Align recovery desktop vertical positions

- UC-003 / RUN-UC003-003; ui / ui_review
- Before revision: sha256:15f609f63efaa8aa4ab725fe5162578471649f4b183100b62e39ceb1163d7c7c
- Fingerprint: recovery-breadcrumb-height-and-vertical-offset
- Evidence: at 1920x1436 browser reports breadcrumb 62.5 px, card top 383.17 px and footer top 941.17 px; node 429:9318 reference specifies 72 px, 392 px and 964 px respectively.

Align recovery breadcrumb height and forgot-password content minimum height to the frozen reference while retaining responsive operation and existing routes/content. Do not change API, schema or behavior. Rebuild and inspect the same bounded geometry. No test cases; append timing and audit.
