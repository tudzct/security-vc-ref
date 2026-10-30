---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-004
category: security
trigger: security_review
error_fingerprint: catalog-input-rejections-not-logged
source_revision_before: sha256:d6fa18fe5052a8e7f94cb0ba49c60fc5da71982afb83f1ed4d49467ef1cff8a5
---

# repair-004

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Central HttpExceptionFilter sessionRoute excludes virtual-backgrounds, so invalid query/payload attempts lack protected rejection events.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: SR-UC-13-A09-03

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
