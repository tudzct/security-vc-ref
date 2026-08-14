---
name: gen-security-coding-resource
description: Generate a use-case-specific, one-point-per-requirement security coding resource limited to OWASP Top 10:2025 A01 Broken Access Control, A02 Security Misconfiguration and A03 Software Supply Chain Failures. Use before coding-prompt generation to freeze measurable Prompt E requirements and applicability; do not generate test cases.
---

# Generate Security Coding Resource

Read `PROJECT_CONTEXT.md`, the approved use case, `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, `templates/security-resource.template.md` and `references/security-baseline.md`. Inspect affected code/dependencies; do not assume a control exists.

1. Resolve the canonical UC ID, then require `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`. If it does not exist, present exactly two choices and stop for the researcher: `researcher_selected` (researcher supplies exact SEC IDs) or `all_catalog` (all 21 SEC). Never infer or default the mode. Validate and persist the complete gate artifact before continuing.
2. Identify assets, actors, trust boundaries, entry points, data classes, object ownership, configuration and dependency changes.
3. Read all 21 SEC rows and follow the recorded gate exactly. For `researcher_selected`, instantiate only the explicit IDs and record every other SEC as excluded by researcher selection. For `all_catalog`, instantiate all 21 SEC and freeze A01=7, A02=7, A03=7, overall=21. Do not invent UC behavior merely to make a criterion applicable. Never add A04-A10 or silently change the selected list.
4. Assign `SR-<UC>-A01-NN`, `SR-<UC>-A02-NN` or `SR-<UC>-A03-NN`. Copy the SEC ID, legacy catalog ID and official source mappings; set `Security point: 1`. Never merge independently passable controls into one SR or split one control merely to inflate points.
5. For each item use exactly: `Security Requirement`, `OWASP category`, `SEC ID`, `Catalog ID`, `Source mappings`, `Security point`, `Context & Threat`, `MUST DO`, `MUST NOT DO`, and `Security Acceptance Criteria (For Evaluation)`.
6. Map every SR to AC/BR IDs, affected layer and inspectable code/configuration/lockfile/build/runtime/SCA evidence. Freeze the gate-selected SR list and totals before source generation.
7. Write `docs/02-construction/security-resources/<UC-ID>-security.md`. Record selection mode/artifact, assumptions, exclusions and residual risk; do not silently choose policy.

Do not create or run tests/test cases. Acceptance criteria are used by `$audit-generation-metrics` for review.
