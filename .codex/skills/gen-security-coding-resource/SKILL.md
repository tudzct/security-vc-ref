---
name: gen-security-coding-resource
description: Generate a use-case-specific, one-point-per-requirement security coding resource limited to OWASP Top 10:2025 A01 Broken Access Control and A02 Security Misconfiguration, then draft researcher-approved tool mappings. Use before coding-prompt generation to freeze measurable Prompt E requirements; do not generate functional test cases.
---

# Generate Security Coding Resource

Read `PROJECT_CONTEXT.md`, the approved use case, `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, `docs/00-context/SR-TOOL-SUPPORT-GATE.md`, `templates/security-point-selection.template.md`, `templates/security-resource.template.md`, `templates/sr-tool-support.template.json`, `templates/sr-tool-support-approval.template.md` and `references/security-baseline.md`. Inspect affected code/dependencies; do not assume a control exists or a tool supports an SR.

1. Resolve the canonical UC ID, then require `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`. If it does not exist, present exactly two choices and stop for the researcher: `researcher_selected` (researcher supplies exact active A01/A02 SEC IDs) or `all_catalog` (all 14 active SEC). Never infer or default the mode. After the decision, create the complete gate artifact from `templates/security-point-selection.template.md`, then validate it before continuing.
2. Identify assets, actors, trust boundaries, entry points, data classes, object ownership, configuration and dependency changes.
3. Read the 14 active A01/A02 SEC rows and follow the recorded gate exactly. For `researcher_selected`, instantiate only the explicit IDs and record every other active SEC as excluded by researcher selection. For `all_catalog`, instantiate all 14 and freeze A01=7, A02=7, overall=14. Reject A03 for new runs. Do not invent UC behavior merely to make a criterion applicable.
4. Assign `SR-<UC>-A01-NN` or `SR-<UC>-A02-NN`. Copy the SEC ID, legacy catalog ID and official source mappings; set `Security point: 1`. Never merge independently passable controls into one SR or split one control merely to inflate points.
5. For each item use exactly: `Security Requirement`, `OWASP category`, `SEC ID`, `Catalog ID`, `Source mappings`, `Security point`, `Context & Threat`, `MUST DO`, `MUST NOT DO`, and `Security Acceptance Criteria (For Evaluation)`.
6. Map every SR to AC/BR IDs, affected layer and inspectable code/configuration/lockfile/build/runtime/SCA evidence. Freeze the gate-selected SR list and totals before source generation.
7. Write `docs/02-construction/security-resources/<UC-ID>-security.md`. Record selection mode/artifact, assumptions, exclusions and residual risk; do not silently choose policy.
8. Acting as the proposing party, create Draft `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json` from `templates/sr-tool-support.template.json` with exactly one row per frozen SR. Reference the exact path/checksum of `security-tools/tool-versions.lock.json` and copy its pinned Semgrep/ZAP image values; never allow per-UC overrides. Codex/AI must propose mappings, create or collect sanitized validation evidence, and expose gaps/uncertainty, but must never mark its own proposal `supported` or `Approved`. The researcher analyzes the proposal and is the sole approver.
9. Create `docs/02-construction/implementation/<UC-ID>/sr-tool-support-approval.md` from `templates/sr-tool-support-approval.template.md` in the same operation. Include one review row per frozen SR, current mapping/evidence gaps, validator command and researcher sign-off block. Keep it exactly synchronized with the JSON. Return both Draft artifacts and stop for approval.

Do not create or run tests/test cases. Acceptance criteria are used by `$audit-generation-metrics` for review.
