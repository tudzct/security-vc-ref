---
name: gen-coding-prompt
description: Generate a complete security coding prompt directly from a use-case Markdown file, including security-resource derivation and Prompts A-F. Use when the user provides or names a file such as uc-1-login.md and wants a security-coding-prompt without manually filling or pasting the external BUSINESS_PROMPT_TEMPLATE; prohibit test-case generation.
---

# Generate Security Coding Prompt From Use Case

Accept a use-case path as the only required input, for example:

`$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md`

Do not ask the user to paste the use-case or prompt template into chat when the file is readable.

## Resolve input

1. Resolve the supplied path relative to the repository root. If only a filename is supplied, search `docs/01-inception/use-cases/` for one unambiguous match.
2. Read the complete use-case file, `PROJECT_CONTEXT.md`, `AGENTS.md`, `docs/00-context/CONNECTED-SOURCES.md`, `templates/coding-prompt.template.md`, `references/prompt-contract.md` and `references/file-workflow.md`.
3. Normalize a filename such as `uc-1-login.md` to canonical ID `UC-001` while preserving the original path. Do not rename the user's file unless requested.
4. Require use-case name, actors, TechnicalReport-derived flow/functional acceptance criteria and open decisions. Stop only for missing or high-impact ambiguity that changes behavior, authorization, data/schema or API contract. Do not create a separate Business Requirements/Business Rules Compliance prompt.

## Resolve connected sources

- Use the Google Drive/Google Sheets plugin for referenced Sheets. Read only specified tabs, ranges or columns and record provenance.
- When a Figma URL/frame/node is referenced, load the installed `figma:figma-design-to-code` skill before retrieving design context. Resolve the exact frame/node and record provenance. Do not substitute or guess an inaccessible design.
- If the use case has no Figma/Sheet reference, continue from local sources and mark the connector input not applicable.

## Generate artifacts

1. Invoke `$gen-security-coding-resource` internally using the resolved use case. Write `docs/02-construction/security-resources/<UC-ID>-security.md`.
2. Fill `templates/coding-prompt.template.md` from the use case, security resource, connected sources and existing code context.
3. Write `docs/02-construction/coding-prompts/<UC-ID>-security-coding-prompt.md`.
4. Include artifact metadata: canonical UC ID/name, source use-case path, security-resource path, source provenance, generation timestamp, status and unresolved decisions.
5. Preserve source AC/BR IDs only as traceability anchors and preserve SR IDs as the security intervention. Prompt E must follow `format_security`; Prompt F must require source code only, no tests/test cases, preservation of TechnicalReport-derived behavior and `$audit-generation-metrics` after implementation.
6. Return the output path and a concise readiness/blocker summary. Do not paste the full generated prompt into chat unless requested.
