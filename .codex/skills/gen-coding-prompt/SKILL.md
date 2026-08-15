---
name: gen-coding-prompt
description: Generate a complete security coding prompt directly from a use-case Markdown file, including security-resource derivation and Prompts A-F. Use when the user provides or names a file such as uc-1-login.md and wants a security-coding-prompt without manually filling or pasting the external BUSINESS_PROMPT_TEMPLATE; prohibit test-case generation.
---

# Generate Security Coding Prompt From Use Case

Accept a use-case path as the only required input, for example:

`$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md`

Do not ask the user to paste the use-case or prompt template into chat when the file is readable.

## Immutable source boundary

- Treat `docs/01-inception/use-cases/uc-*.md` as read-only inputs derived from `resource/TechnicalReport.pdf`.
- Never edit, format, rename, move, delete or append content to a source UC, including status, decisions, normalized contracts or Security Requirements.
- Write every derived value only to `docs/02-construction/` artifacts. If the source is inconsistent or incomplete, record the issue in generated artifact metadata or stop for researcher input; never fix the UC in place.

## Resolve input

1. Resolve the supplied path relative to the repository root. If only a filename is supplied, search `docs/01-inception/use-cases/` for one unambiguous match.
2. Read the complete use-case file as the authoritative TechnicalReport-derived functional input. The tracked UC files in `docs/01-inception/use-cases/` intentionally preserve Prompt A-D without normalization or added security text. Use `resource/TechnicalReport.pdf` only as provenance or when the researcher explicitly requests comparison.
3. Read `PROJECT_CONTEXT.md`, `AGENTS.md`, `docs/00-context/CONNECTED-SOURCES.md`, `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md`, `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, `docs/00-context/SR-TOOL-SUPPORT-GATE.md`, `templates/experiment-configuration.template.json`, `templates/security-point-selection.template.md`, `templates/sr-tool-support-approval.template.md`, `templates/coding-prompt.template.md`, `references/prompt-contract.md` and `references/file-workflow.md`.
4. Normalize a filename such as `uc-1-login.md` to canonical ID `UC-001` while preserving the original path. Do not rename the user's file unless requested.
5. Require the TechnicalReport-derived use-case specification and Project-Specific Implementation Context (Prompts A-D). Do not rewrite, normalize or append decisions/security requirements to the source UC. Record unresolved ambiguities only in generated artifact metadata. Apply the project-approved response normalization automatically: preserve UC HTTP status, business fields and safe messages; treat a raw success example as the domain payload inside `{ success: true, message, data }`; map errors to `{ success: false, statusCode, message, timestamp, path }`. Never ask again merely because the UC raw shape differs from these envelopes. Stop only for missing or high-impact ambiguity that changes behavior, authorization, data/schema, HTTP status, business fields or message semantics. Do not create a separate Business Requirements/Business Rules Compliance prompt.

## Resolve connected sources

- Use the Google Drive/Google Sheets plugin for referenced Sheets. Read only specified tabs, ranges or columns and record provenance.
- When a Figma URL/frame/node is referenced, first load `resolve-figma-design-dataset` and resolve the UC to its frozen snapshot. Use the installed `figma:figma-design-to-code` skill and live plugin only when creating or refreshing a missing dataset version. Record dataset ID, node ID and provenance; do not substitute or guess an inaccessible design.
- If the use case has no Figma/Sheet reference, continue from local sources and mark the connector input not applicable.

## Generate artifacts

1. Require a Confirmed unified experiment configuration and activate its security-scope gate for this UC. If missing, collect the unified configuration fields and stop for confirmation. Create or validate the security-point projection with configuration checksum, then invoke `$gen-security-coding-resource` internally using the resolved use case and projection.
2. Require both `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json` and `docs/02-construction/implementation/<UC-ID>/sr-tool-support-approval.md`. Validate exact agreement between them plus exact SR equality, central tool-version lock path/checksum, exact image equality with that lock, mapping evidence, `support_status: supported` for every selected SR, successful validator evidence, and explicit researcher `status: Approved`/sign-off. If either artifact is Draft, missing, inconsistent or invalid, return both paths and stop; do not generate the coding prompt.
3. Fill `templates/coding-prompt.template.md` from the use case, security resource, approved tool-support artifact, connected sources and existing code context.
4. Write `docs/02-construction/coding-prompts/<UC-ID>-security-coding-prompt.md`.
5. Include artifact metadata: canonical UC ID/name, source use-case path, unified experiment configuration path/checksum, security-resource path, security-point selection mode/artifact, SR tool-support approval path/checksum, frozen totals, source provenance, generation timestamp, status and unresolved decisions.
6. Preserve source AC/BR IDs only as traceability anchors and preserve SR IDs as the security intervention. Prompt E must follow `format_security`; Prompt F must require source code only, no functional tests/test cases, preservation of TechnicalReport-derived behavior, repair completion, then `$post-repair-security-scan` before final security metrics.
7. Return the output path and a concise readiness/blocker summary. Do not paste the full generated prompt into chat unless requested.

For Prompt A, show both the UC domain payload and its normalized HTTP envelope when that distinction helps implementation. For Prompt C/D, type and read the normalized envelope rather than the raw UC example. Reuse the existing global response interceptor/filter; do not generate endpoint-specific bypasses solely to imitate a raw example.
