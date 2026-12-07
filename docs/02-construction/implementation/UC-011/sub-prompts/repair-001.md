# Repair 001 — technical compile fix

**Evidence:** The Compose frontend build failed with `TS6133` at `finalsource/fe/src/pages/AccountSettingsPage.tsx(4,87)`: the imported `ProfileLocation` type is declared but never read.

**Objective:** Remove only the unused `ProfileLocation` import from `AccountSettingsPage.tsx`. Do not change runtime behavior or make the separate `candidate.revision` type-narrowing fix in this repair; that second compiler finding will be evaluated in a separate repair if it remains after this one.

**Boundaries:** Keep the edit under `finalsource/`. Use the approved UC-011 A-D prompt, approved schema, source, and checksum-verified run projection only. Do not read raw experiment configuration, workflow state, suggestion, security resource/catalog/invariants/assessment, or use security information. Do not create or run tests/test cases. Do not run build, lint, Docker, audit, or another repair in this invocation. After the one-line correction, report the changed path and source revision using the run's deterministic source-hash algorithm.
