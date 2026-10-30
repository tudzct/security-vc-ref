---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-009
category: technical
trigger: compile
error_fingerprint: figma-css-custom-property-slash
source_revision_before: sha256:968e4c6ddfd16da84c54c9dc51de07915471a23eccaa8ec5fcd4dcc09b8642b9
status: Executing
---

# repair-009

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: Current full Docker FE build fails Vite lightningcss minification: Unexpected token Delim slash in gap:var(--spacing\\/4,16px). Normalize only CSS custom-property identifiers inside captured var() expressions to valid hyphen names, preserving every fallback and component tree. Rebuild affected images and refresh existing inventory from those exact images.

Allowed files: finalsource/fe/src/components/design/Snapshot*.tsx, finalsource/deployment/component-inventory.json.
Affected requirements: Technical/flow prerequisite; no frozen catalog modification.

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
