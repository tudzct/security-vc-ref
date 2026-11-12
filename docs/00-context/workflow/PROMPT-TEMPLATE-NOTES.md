# RQ3 coding-prompt template notes

- The active 100ms Video Conferencing and Live Streaming UC plus its companion API contracts and preserved package evidence under `resource/project-specs/100ms-video-conferencing-and-live-streaming/` remains the functional baseline for Prompts A-D.
- The generated artifact is `<UC-ID>-coding-prompt.md` and contains only Prompts A-D.
- Do not create, rename or embed an additional security-requirement or business-compliance prompt component.
- Non-security execution boundaries—source-only output, no tests/test cases, output root, telemetry and final hash—belong in artifact metadata and the shared `Generation boundaries` section.
- Security scope selection remains unchanged. Exact selected SEC/CWE records from the CWE/MITRE catalog are frozen in `docs/02-construction/security-resources/<UC-ID>-security.json` as an independent post-generation measurement denominator.
- The coding prompt must not contain the security-resource path, SEC/SR IDs, selected scope or equivalent security guidance.
- Generation and every repair must not read security resources, security assessments or scanner findings.
- Repair prompts have no template. AI writes and persists the exact free-form prompt used for each technical/UI/flow repair, with a run-wide maximum of 10.
- After the repair loop is closed, an independent audit may read the security resource and score final source `met`, `unmet` or `not_evaluable`. Those results never trigger repair.
