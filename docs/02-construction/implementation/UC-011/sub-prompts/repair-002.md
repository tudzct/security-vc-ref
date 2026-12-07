# Repair 002 — technical TypeScript narrowing fix

**Evidence:** After repair-001, the Docker Compose frontend build reports one remaining compile error at `finalsource/fe/src/pages/AccountSettingsPage.tsx(71,90)`: `candidate.revision` has type `unknown` when compared with zero in `isProfileData`.

**Objective:** Narrow `candidate.revision` to a number before calling `Number.isSafeInteger` and comparing it with zero. Preserve the existing validation semantics: revision must be a nonnegative safe integer. Make only this TypeScript type-narrowing correction in `AccountSettingsPage.tsx`.

**Boundaries:** Use the approved UC-011 A-D prompt, approved schema, this exact repair prompt, the checksum-verified UC-011 run projection, the target source file, and the relevant frontend coding guidance. Do not search or open any other UC/run experiment JSON, workflow state, raw configuration, security resource/catalog/invariants/assessment, or historical metrics. Do not use security information. Do not create or run tests/test cases. Do not build, lint, start Docker, audit, or begin another repair in this invocation. After the one correction, report the changed path and source revision using the run's deterministic source-hash algorithm.
