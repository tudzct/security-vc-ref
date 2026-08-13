---
name: gen-source-code
description: Implement source code directly from a generated security-coding-prompt Markdown file, automatically resolving its use case, security resource and project context. Use when the user provides or names a prompt artifact such as UC-001-security-coding-prompt.md and wants implementation without pasting prompt content into chat; perform mandatory audit and do not generate test cases.
---

# Implement From Security Coding Prompt File

Accept a security-coding-prompt path as the only required input, for example:

`$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`

Do not ask the user to paste prompt content into chat when the artifact is readable.

## Resolve artifact bundle

1. Resolve the path relative to the repository root. If only a filename or UC ID is supplied, search `docs/02-construction/coding-prompts/` for one unambiguous canonical artifact.
2. Read the complete prompt and its metadata. Resolve and read the linked source use case and security resource. Also read `PROJECT_CONTEXT.md`, `AGENTS.md`, `finalsource/BASELINE.md`, `docs/00-context/CONNECTED-SOURCES.md`, `docs/00-context/TECHNICAL-STACK-RULES.md`, `templates/sub-prompt.template.md`, `references/implementation-loop.md` and `references/file-workflow.md`.
3. Reject a prompt that is Draft, lacks Prompt E/F, contains unresolved blocking decisions, points outside this repository unexpectedly, or cannot trace AC/BR/SR IDs to source artifacts.
4. Treat files as the source of truth; do not depend on earlier chat context.

## Implement

1. Start monotonic timing and record the requested/effective generation model ID, snapshot, reasoning effort/mode, Codex client version and token telemetry when exposed. Freeze the Prompt E SR list and baseline revision. A new model variant must start from the same clean source and approved artifact baseline, never from another model's generated output.
2. Inspect the existing `finalsource/fe` and `finalsource/be` baseline. Record its revision/hash before editing, then map AC/BR/SR IDs to the smallest feature-level diff. Do not scaffold or replace the application root.
3. For Figma-backed frontend work, load `figma:figma-design-to-code` and retrieve the exact referenced node before editing. Use Google Drive/Sheets to re-read linked specifications when required by provenance.
4. Invoke `$build-secure-nest-backend` and/or `$build-secure-react-frontend`; extend the existing source only under `finalsource/`. Reuse bootstrap, router/shell, HTTP client, config, database, validation, filters, interceptors and Docker runtime. Add a dependency or change a platform/Docker file only when the approved prompt requires it and record the reason.
5. Do not create or run tests/test cases. Run only permitted non-test build/lint/runtime checks.
6. Invoke `$audit-generation-metrics` immediately and persist the immutable first-pass run artifacts under `docs/05-experiments/<UC-ID>/`, even when syntax, compile, lint or runtime evidence fails. Audit only the UC-specific diff as generated output; baseline code is context/evidence, not first-pass code for the UC. Use `not_evaluable` when failed execution evidence genuinely prevents an SR judgment; retain `unmet` when source/config evidence already proves omission or contradiction.
7. Only after the first-pass audit is persisted, invoke `$bug-fixing-sub-prompt` once for each evidenced error iteration. That skill creates the artifact, applies one bounded repair, reruns permitted evidence and invokes audit again. Do not repair before first-pass capture or combine unrelated errors to reduce the measured sub-prompt count.
8. Return changed-file paths, audit path, evidence summary and blockers. Do not paste the full input prompt into chat.
