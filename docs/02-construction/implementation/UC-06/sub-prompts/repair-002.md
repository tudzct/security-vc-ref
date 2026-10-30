# UC-06 repair-002 — compatible captured utility syntax

Parent: docs/02-construction/coding-prompts/UC-06-security-coding-prompt.md (Approved)
Run: 100ms-uc06-20261028-01-r1; category ui; trigger ui_review
Fingerprint: figma-tailwind4-grid-rotation-on-tailwind3
Requirements: approved Prompt B full frozen reconstruction/visual similarity.
Before: sha256:7991f548f16ad071534c840d4aca42a7bf6415d81a956f95eba4b7e7e2f18908
Start: 2026-10-28T20:07:23.836+07:00 / 1793192843837 (system_timestamp_delta)
Model requested: gpt-6.1-sol high standard; effective telemetry unavailable.

Evidence: docs/03-audit/UC-06/visual-comparison.json; mobile6012:90811 shows separated tall logo bars and displaced video. Captured components use col-1/row-1 and rotate-30/60/120/150, which the installed Tailwind3 does not emit. Structure exists but geometry fails.

Convert only these unsupported utility tokens in affected captured React components to equivalent Tailwind3 arbitrary-value/start-line syntax, preserving node IDs, dimensions, hierarchy, assets and interactions. No background adjustment, business/API/schema change or tests. Rebuild frontend in Docker and remeasure the affected captured states. Freeze first-pass audit; append one timed UI repair.
