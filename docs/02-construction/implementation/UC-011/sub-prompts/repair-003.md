# Repair 003 — technical TypeScript narrowing fix

**Evidence:** The Docker Compose frontend build reports `TS18046` at `AccountSettingsPage.tsx:71:90`: `candidate.revision` has type `unknown` when compared with zero inside `isProfileData`.

**Objective:** In `isProfileData`, add a `typeof candidate.revision === 'number'` guard before the existing `Number.isSafeInteger(candidate.revision)` and `candidate.revision >= 0` checks. Preserve the existing requirement that revision be a nonnegative safe integer. Change only this guard in `AccountSettingsPage.tsx`.

**Boundaries:** The isolated workspace contains only this target file, the approved UC-011 A-D prompt, the approved schema, the resolver-produced UC-011 assignment projection, this exact repair prompt, and the relevant React rules. Read only the target file and this repair prompt. Do not search or open any other file, UC/run artifact, raw configuration, workflow state, security resource/catalog/invariants/assessment, or historical metrics. Do not use security information. Do not create or run tests/test cases, build, lint, Docker, audit, or another repair. Return only the patch summary and the changed path.
