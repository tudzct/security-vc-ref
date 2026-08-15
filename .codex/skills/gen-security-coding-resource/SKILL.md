---
name: gen-security-coding-resource
description: Generate a use-case-specific, one-point-per-requirement security coding resource limited to OWASP Top 10:2025 A01 Broken Access Control and A02 Security Misconfiguration. Use before coding-prompt generation to freeze Prompt E requirements independently of security evaluation tools; do not generate functional test cases.
---

# Generate Security Coding Resource

Read `PROJECT_CONTEXT.md`, the approved use case, `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md`, `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, `templates/experiment-configuration.template.json`, `templates/security-point-selection.template.md`, `templates/security-resource.template.md` and `references/security-baseline.md`. Inspect affected code/dependencies; do not read security-tool policies, rules, fixtures, mappings or findings.

1. Resolve the canonical UC ID, then locate a Confirmed unified experiment configuration containing that UC. If none exists, collect exactly `researcher_selected` (researcher supplies exact active A01/A02 SEC IDs) or `all_catalog` (all 14 active SEC), researcher identity, audit protocol and planned run assignments, write a Draft configuration and stop for confirmation. Once Confirmed, activate the UC security scope by creating `docs/02-construction/implementation/<UC-ID>/security-point-selection.md` from its template with the configuration path/checksum, then validate exact agreement before continuing. Never infer or default the mode.
2. Identify assets, actors, trust boundaries, entry points, data classes, object ownership, configuration and dependency changes.
3. Read the 14 active A01/A02 SEC rows and follow the recorded gate exactly. For `researcher_selected`, instantiate only the explicit IDs and record every other active SEC as excluded by researcher selection. For `all_catalog`, instantiate all 14 and freeze A01=7, A02=7, overall=14. Reject A03 for new runs. Do not invent UC behavior merely to make a criterion applicable.
4. Assign `SR-<UC>-A01-NN` or `SR-<UC>-A02-NN`. Copy the SEC ID, legacy catalog ID and official source mappings; set `Security point: 1`. Never merge independently passable controls into one SR or split one control merely to inflate points.
5. For each item use exactly: `Security Requirement`, `OWASP category`, `SEC ID`, `Catalog ID`, `Source mappings`, `Security point`, `Context & Threat`, `MUST DO`, `MUST NOT DO`, and `Security Acceptance Criteria (For Evaluation)`.
6. Map every SR to AC/BR IDs, affected layer and inspectable code/configuration/lockfile/build/runtime/SCA evidence. Freeze the gate-selected SR list and totals before source generation.
7. Write `docs/02-construction/security-resources/<UC-ID>-security.md`. Record selection mode/artifact, assumptions, exclusions and residual risk; do not silently choose policy.
8. Return the security-resource path and continue to coding-prompt generation. Security-tool support, rule availability and evaluator approval are never prerequisites and must not be recorded in this artifact.

Do not create or run tests/test cases. Acceptance criteria are used by `$audit-generation-metrics` for review.
