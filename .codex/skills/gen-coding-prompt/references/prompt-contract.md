# Prompts A-F contract

- Prompt A: NestJS endpoint, DTO, service, repository/entity impact and response/error contract.
- Prompt B: exact-scope Figma UI, components, accessibility and visual states.
- Prompt C: typed API service, state/data flow, routing and success behavior.
- Prompt D: client validation, loading, exceptions, recovery and safe errors.
- Prompt E: SR IDs in `format_security` structure with Context & Threat, MUST DO/MUST NOT DO and Security Acceptance Criteria.
- Prompt F: project context and priority; source code only; no tests/test cases; preserve TechnicalReport-derived behavior; mandatory audit invocation.

Prompts A-D are the functional baseline derived from `resource/TechnicalReport.pdf` and the approved UC/API artifacts. `resource/BUSINESS_PROMPT_TEMPLATE.docx` is an external structural reference only. Prompt E is the only added experimental component and contains Security Requirements. Do not generate a separate Business Requirements/Business Rules Compliance prompt. AC/BR IDs remain only for source traceability, not scored metrics.
