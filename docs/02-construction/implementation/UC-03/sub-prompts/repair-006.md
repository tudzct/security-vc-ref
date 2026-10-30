---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-006
category: security
trigger: security_review
error_fingerprint: media-auth-parent-session-gate
source_revision_before: sha256:9b2b7667655815d867d60e5d485d1573ad8e38106df311348316e2651ce19511
status: Executing
---

# repair-006

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: First-pass source review shows media auth loads stream/member/job but omits the approved parent session LIVE and LIVE_STREAM conditions. Load the parent session and reject absent/ended/non-stream sessions before authorizing media, preserving current credential and version checks.

Allowed files: finalsource/be/src/modules/streams/media-auth.controller.ts.
Affected requirements: SR-UC-03-A01-02, SR-UC-03-A01-04, SR-UC-03-A06-03, SR-UC-03-A10-03

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
