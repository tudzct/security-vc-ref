---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-007
category: security
trigger: security_review
error_fingerprint: provider-auth-event-coverage
source_revision_before: sha256:15614986a9a57870715470ddc007c978fb186b0b33cf8c91afcea60c68ffd592
status: Executing
---

# repair-007

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: First-pass review finds accepted control auth returns before logging and signed adapter authentication/nonce rejection is silent. Add bounded success/rejection metadata at those exact authentication boundaries; never log credentials, nonce, signatures, payloads or URLs.

Allowed files: finalsource/be/src/modules/streams/media-auth.controller.ts, finalsource/provider/server.mjs.
Affected requirements: SR-UC-03-A09-02, SR-UC-03-A09-03

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
