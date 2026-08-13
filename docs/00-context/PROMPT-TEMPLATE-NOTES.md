# Prompt template adaptation

The canonical project template at `templates/coding-prompt.template.md` is adapted from the external reference `resource/BUSINESS_PROMPT_TEMPLATE.docx`. That reference focuses on business compliance; this research does not adopt that focus.

## Research baseline and deliberate removal

- The implementation baseline is `resource/TechnicalReport.pdf`: its use-case, API, UI, flow, validation and error-handling content supplies Prompts A-D.
- This research adds one experimental prompt dimension only: `SECURITY_REQUIREMENT` in Prompt E.
- `Prompt E: Business Rules Compliance` from `BUSINESS_PROMPT_TEMPLATE.docx` is deliberately excluded. The project must not recreate, rename or invoke a separate business-requirement prompt/component.
- Business correctness metrics are outside the study. TechnicalReport-derived UC/AC/BR content is used only as source-generation context and traceability, not as a scored result.

- Prompts A-D retain backend, UI, integration, validation and error-handling responsibilities.
- Original `Prompt E: Business Rules Compliance` is replaced by `Prompt E: Security Requirements`.
- Prompt E is restricted to applicable SEC selected from the fixed 21-SEC catalog (7 each for OWASP Top 10:2025 A01, A02 and A03), with one point per instantiated SR. Use `OWASP-2025-SECURITY-SCORING.md` for applicability, IDs, sources and scoring; do not add A04-A10 to the experiment denominator.
- Each Prompt E item follows `resource/format_security.md`: Context & Threat, MUST DO/MUST NOT DO and Security Acceptance Criteria.
- Prompt F retains implementation context and explicitly prohibits generating/running tests or test cases.
- TechnicalReport-derived functional/API requirements remain authoritative baseline inputs and are audited separately; they are not regenerated or redefined inside Prompt E.
- Every initial generation and bug-fixing sub-prompt must invoke the audit skill.
