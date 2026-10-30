---
artifact_type: bug-fixing-sub-prompt
repair_id: repair-003
uc_id: UC-07
run_id: 100ms-uc07-20261029-01-r1
category: ui
trigger: ui_review
---

# Restore Figma mobile role-group row geometry

Parent: docs/02-construction/coding-prompts/UC-07-security-coding-prompt.md.
Frame: 6012:90889, Role Group Menu. Evidence: natural 393x852 screenshot docs/03-audit/UC-07/visual/6012-90889.png against frozen reference; RGB SSIM 0.89881294 <0.90. The generated flowing bottom borders add one CSS pixel per header/menu row, progressively shifting group bounds and increasing menu height. Figma native strokes do not reserve extra flow height. Fingerprint: UC07-mobile-role-group-flow-border-height.
Source before: sha256:24466d1d365b62ea2dae35c1dca05d064a9aa3ce44b62de66f1d3b05a3e45a28.

Correct only Snapshot135.tsx row divider geometry: replace layout-consuming bottom borders with inset bottom strokes using the same frozen border color. Preserve visible groups, content, typography, tokens, local assets and all behavior. Rebuild/lint FE in Docker and recapture the exact frame at natural dimensions. Refresh derived image component inventory after the rebuild to keep its existing content binding current; do not change dependency or collector policy. No reference-image changes, alignment masks, screenshot color adjustment, API/schema/authorization/business changes, tests or unrelated visual edits.
