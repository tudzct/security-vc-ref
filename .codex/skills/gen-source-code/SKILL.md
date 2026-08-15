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
2. Read the complete prompt and its metadata. Resolve and read the linked source use case, unified experiment configuration, security-point selection artifact, security resource and researcher-approved SR tool-support artifact. Also read `PROJECT_CONTEXT.md`, `AGENTS.md`, `finalsource/BASELINE.md`, `docs/00-context/CONNECTED-SOURCES.md`, `docs/00-context/TECHNICAL-STACK-RULES.md`, `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md`, `docs/00-context/SECURITY-POINT-SELECTION-GATE.md`, `docs/00-context/SR-TOOL-SUPPORT-GATE.md`, `docs/00-context/MODEL-SELECTION-GATE.md`, `templates/sub-prompt.template.md`, `references/implementation-loop.md` and `references/file-workflow.md`. Reject a missing/invalid gate, non-Approved tool support, or any mismatch among the gates, security resource and Prompt E IDs/totals.
3. Reject a prompt that is Draft, lacks Prompt E/F, contains unresolved blocking decisions, points outside this repository unexpectedly, or cannot trace AC/BR/SR IDs to source artifacts.
4. Treat files as the source of truth; do not depend on earlier chat context.

## Implement

1. Enforce logical gate 2 from `docs/00-context/MODEL-SELECTION-GATE.md` before `codex --version`, timing or source edits. Select exactly one `run_id` from the Confirmed unified configuration. Require `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/model-selection.md` and validate its checksum, model tuple, replicate index, run order and audit protocol against the configuration. If missing or invalid, present configured run assignments or collect a complete new assignment and stop for researcher confirmation. Requested label/model ID/effort/mode must never be `null`, `unknown`, `not-requested`, defaulted or inferred. Then run `codex --version` and record its exact output.
2. Inspect the existing `finalsource/fe` and `finalsource/be` baseline. Record its revision/hash, freeze the Prompt E SR list, and map AC/BR/SR IDs to the smallest feature-level diff. A new model variant must start from the same clean source and approved artifact baseline, never from another model's generated output. Do not scaffold or replace the application root.
3. Immediately before the first source mutation, run `.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py` and retain its timezone-qualified ISO-8601 and Unix epoch-millisecond output. Immediately after the complete first-pass source generation and before build, audit or repair, run it again for the end fields. Set `timing_method: system_timestamp_delta` and derive `duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000`; never type, estimate or backfill either endpoint. Reject a negative duration. This wall-clock method is the canonical research timer because tool calls may use different processes.
4. For Figma-backed frontend work, load `resolve-figma-design-dataset` and require a checksum-valid `ready` snapshot before editing. Load `figma:figma-design-to-code` and retrieve the live node only to create or refresh a missing dataset version. Use Google Drive/Sheets to re-read linked specifications when required by provenance.
5. Invoke `$build-secure-nest-backend` and/or `$build-secure-react-frontend`; extend the existing source only under `finalsource/`. Reuse bootstrap, router/shell, HTTP client, config, database, validation, filters, interceptors and Docker runtime. Add a dependency or change a platform/Docker file only when the approved prompt requires it and record the reason.
6. After the first-pass timer stops, read effective model ID/snapshot, effective reasoning effort and input/output token telemetry from the generation runner when exposed. Only these effective/telemetry fields may be `null` with a reason. Keep `requested`, `effective` and `observed_post_run` fields separate; a post-run observation must never backfill an unknown effective value.
7. Do not create or run tests/test cases. Run only permitted non-test build/lint/runtime checks.
8. Invoke `$audit-generation-metrics` immediately to persist generation telemetry and evidence needed to drive repairs, but do not publish a security score before the repair loop ends. Audit only the UC-specific diff as generated output; baseline code is context/evidence, not generated output for the UC.
9. Only after the first-pass audit is persisted, invoke `$bug-fixing-sub-prompt` once for each evidenced error iteration. That skill creates the artifact, applies one bounded repair, reruns permitted evidence and invokes audit again. Do not repair before first-pass capture or combine unrelated errors to reduce the measured sub-prompt count.
10. After the repair loop reaches a terminal state, invoke `$post-repair-security-scan` exactly once against the final source/runtime. Do not run it before or between repairs. Use its normalized SR results as the only security score for the run. Never create another repair from a tool finding without a new explicit researcher approval.
11. Return changed-file paths, audit path, post-repair tool artifact paths/status when configured, evidence summary and blockers. Do not paste the full input prompt into chat.
