---
name: gen-security-coding-resource
description: Generate a use-case-specific, one-point-per-requirement security coding resource limited to OWASP Top 10:2025 A01 Broken Access Control, A02 Security Misconfiguration and A03 Software Supply Chain Failures. Use before coding-prompt generation to freeze measurable Prompt E requirements and applicability; do not generate test cases.
---

# Generate Security Coding Resource

Read `PROJECT_CONTEXT.md`, the approved use case, `templates/security-resource.template.md` and `references/security-baseline.md`. Inspect affected code/dependencies; do not assume a control exists.

1. Identify assets, actors, trust boundaries, entry points, data classes, object ownership, configuration and dependency changes.
2. Read and classify all 21 SEC rows (7 A01, 7 A02, 7 A03). Select all and only applicable SEC before generation; record a concrete `not_applicable` rationale for every excluded SEC. Never add scored A04-A10 requirements or silently change the 21-SEC catalog.
3. Assign `SR-<UC>-A01-NN`, `SR-<UC>-A02-NN` or `SR-<UC>-A03-NN`. Copy the SEC ID, legacy catalog ID and official source mappings; set `Security point: 1`. Never merge independently passable controls into one SR or split one control merely to inflate points.
4. For each item use exactly: `Security Requirement`, `OWASP category`, `SEC ID`, `Catalog ID`, `Source mappings`, `Security point`, `Context & Threat`, `MUST DO`, `MUST NOT DO`, and `Security Acceptance Criteria (For Evaluation)`.
5. Map every SR to AC/BR IDs, affected layer and inspectable code/configuration/lockfile/build/runtime/SCA evidence. Freeze the SR list and category totals before source generation.
6. Write `docs/02-construction/security-resources/<UC-ID>-security.md`. Record assumptions, exclusions and residual risk; do not silently choose policy.

Do not create or run tests/test cases. Acceptance criteria are used by `$audit-generation-metrics` for review.
