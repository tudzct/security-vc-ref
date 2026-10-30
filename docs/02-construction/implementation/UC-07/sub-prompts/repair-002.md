---
artifact_type: bug-fixing-sub-prompt
repair_id: repair-002
uc_id: UC-07
run_id: 100ms-uc07-20261029-01-r1
category: security
trigger: security_review
---

# Bind inventory freshness to runtime image content

Parent: docs/02-construction/coding-prompts/UC-07-security-coding-prompt.md.
Requirement: SR-UC-07-A03-02. Fingerprint: UC07-inventory-buildkit-attestation-sensitive-identity.
Source before: sha256:42e0aac7004dcd94a5923a5d0fe8cbaba80bbbe708116a1ea23f124d86c1137c.

Evidence: the cached Compose rebuild re-emits BuildKit provenance and changes manifest-list IDs despite unchanged runtime config and layers. Previously collected manifest IDs no longer resolve as local image aliases. Current inventory has no independent stable runtime-content identity, so freshness cannot be checked after a rebuild.

Change only component_inventory.py and its generated component-inventory.json. Retain the observed manifest ID as collection provenance, add SHA256 of canonical image runtime Config/RootFS/Architecture/Os as stable content identity, document this distinction and refresh all five installed component inventories. Independently recompute all five fingerprints. No package upgrades, runtime image/source changes, external scans, API/schema/business change or tests. Record one bounded repair with its own timer; preserve first-pass.
