---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-008
category: security
trigger: security_review
error_fingerprint: runtime-library-inventory-gap
source_revision_before: sha256:e5e6b4e7e8124c7375e2caaef73d62b6a8c357419d120a60c32ce38c3716b175
status: Executing
---

# repair-008

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: First-pass component inventory records npm lock entries and images but lacks newly installed runtime OS library versions. Add a local read-only image inventory collector, capture package-manager inventories plus embedded MediaMTX Go modules and actual image digests, retaining trusted source identities. No vulnerability scanner or tests.

Allowed files: finalsource/deployment/component_inventory.py, finalsource/deployment/component-inventory.json.
Affected requirements: SR-UC-03-A03-02

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
