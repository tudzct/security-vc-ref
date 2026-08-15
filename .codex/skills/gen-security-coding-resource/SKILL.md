---
name: gen-security-coding-resource
description: Generate a use-case-specific, one-point-per-requirement security coding resource limited to OWASP Top 10:2025 A01 Broken Access Control and A02 Security Misconfiguration. Use before coding-prompt generation to freeze Prompt E requirements independently of security evaluation tools; do not generate functional test cases.
---

# Generate Security Coding Resource

Read `PROJECT_CONTEXT.md`, the approved use case, the experiment/security gates, `templates/research/security-scope-activation.template.json`, `templates/construction/security-resource.template.json` and `references/security-baseline.md`. Inspect affected code/dependencies; do not read evaluator material.

1. Resolve the UC and Confirmed configuration. Create compact `security-scope-activation.json`, then resolve and validate the exact scope directly from the configuration. Never infer/default or duplicate scope fields in the receipt.
2. Identify assets, actors, trust boundaries, entry points, data classes, object ownership, configuration and dependency changes.
3. Read the 48 active A01/A02 SEC records only from `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json`; it is the sole AI-authoritative catalog. Never parse `OWASP-2025-SECURITY-SCORING.md` as generation input because it is a researcher-facing projection. Follow the recorded gate exactly. For `researcher_selected`, instantiate only the explicit IDs and record every other active SEC as excluded by researcher selection. For `all_catalog`, instantiate all 48 and freeze A01=22, A02=26, overall=48. Reject A03 for new runs. Do not invent UC behavior merely to make a criterion applicable.
4. Assign `SR-<UC>-A01-NN` or `SR-<UC>-A02-NN`. Copy the canonical SEC ID, official source mappings, primary source URL and applicable ASVS fields; set `Security point: 1`. Never merge independently passable controls into one SR or split one control merely to inflate points.
5. For each item use exactly: `Security Requirement`, `OWASP category`, `SEC ID`, `Source mappings`, `Source URLs`, `Security point`, `Context & Threat`, `MUST DO`, `MUST NOT DO`, and `Security Acceptance Criteria (For Evaluation)`. `SEC ID` is the canonical catalog identifier; do not require the retired legacy catalog ID for new artifacts.
6. Map every SR to AC/BR IDs, affected layer and inspectable code/configuration/lockfile/build/runtime/SCA evidence. Freeze the gate-selected SR list and totals before source generation.
7. Write canonical `docs/02-construction/security-resources/<UC-ID>-security.json`. Use structured stable-ID entries and concise acceptance/evidence fields; do not repeat catalog prose in multiple fields.
8. Return the security-resource path and continue to coding-prompt generation. Security-tool support, rule availability and evaluator approval are never prerequisites and must not be recorded in this artifact.

Do not create or run tests/test cases. Acceptance criteria are used by `$audit-generation-metrics` for review.
