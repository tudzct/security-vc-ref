---
artifact_type: bug-fixing-sub-prompt
repair_id: repair-001
uc_id: UC-07
run_id: 100ms-uc07-20261029-01-r1
category: security
trigger: security_review
---

# Repair stale component image inventory

Parent: docs/02-construction/coding-prompts/UC-07-security-coding-prompt.md (Approved).
Evidence: docs/03-audit/UC-07/first-pass-checks.json lists three image ID mismatches against current Docker builds. Fingerprint: UC07-component-inventory-image-identities-stale.
Requirement: SR-UC-07-A03-02. Source before: sha256:b26e74705bf7510b3fab237ed532e4af0b489abe497a3f2dbb6de26fe52718c4.

Use the existing read-only component_inventory.py to regenerate installed package/image metadata from exact local runtime images. Preserve exact npm lockfile package inventory and origins; update current scope/observation time prospectively. Verify every recorded image ID and package list against local image metadata. No dependency upgrades, scanner, feature, API, schema, credential, unrelated source or immutable first-pass metric change. No tests/test cases. Record dedicated timestamps and one repair entry.
