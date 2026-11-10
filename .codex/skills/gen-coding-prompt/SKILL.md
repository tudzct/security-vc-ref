---
name: gen-coding-prompt
description: Generate a functional coding prompt containing Prompts A-D directly from a Clicon use-case Markdown file while independently freezing the confirmed security resource for post-generation metrics. Use when the user provides or names a file such as uc-01-register-and-verify-email.md; support researcher-selected and AI-suggested-then-researcher-confirmed scopes without adding security requirements or generating tests.
---

# Generate Coding Prompt From Use Case

Accept a use-case path as the only required input, for example:

`$gen-coding-prompt docs/01-inception/use-cases/uc-01-register-and-verify-email.md`

Do not ask the researcher to paste the use case or template when files are readable.

## Immutable source boundary

- Treat the 20 active `docs/01-inception/use-cases/uc-*.md` files as read-only Clicon inputs imported from `resource/clicon-spec/`.
- Write derived values only under `docs/02-construction/`.
- Apply the approved response normalization automatically while preserving UC status, business fields and safe messages.
- Stop only for ambiguity that materially changes behavior, authorization, API, schema or data.

## Resolve input and connected sources

First execute `python3 .codex/skills/run-secure-aidlc/scripts/resolve_prompt_context.py <UC-ID>`. Use its explicit allowlist projection for configuration identity, checksums and design activation. Never read or print raw configuration, suggestion or workflow-state JSON during prompt composition, including via an ad-hoc filter. Nested `use_cases[].security_scope` survives a top-level denylist. On `ready`, reuse the verified frozen denominator and confirmed decisions; skip resource regeneration. On `input-required`, complete the isolated configuration/resource phase; on `blocked`, stop for workflow diagnosis. A prior contaminated-context flag does not contaminate a new clean conversation by itself.

1. Resolve the use-case path and canonical UC ID.
2. Read the complete UC, project/file contracts, experiment gates and `templates/construction/coding-prompt.template.md`.
3. Resolve frozen Figma/Sheets inputs only when referenced, using their dedicated skills/plugins and recorded provenance.
4. Preserve source AC/BR IDs as functional traceability anchors. Do not create business-correctness metrics.

## Freeze the independent security resource

1. Require a Confirmed configuration and compact security-scope activation receipt.
2. Invoke `$gen-security-coding-resource` as an isolated resource-write phase to write `docs/02-construction/security-resources/<UC-ID>-security.json` with the selected frozen SR denominator. Retain only its completion status, path and checksum; do not return its content to the prompt-composition phase.
3. Treat that resource, the catalog and `docs/00-context/security/SECURITY-INVARIANTS-AUDIT-ONLY.md` as post-generation audit input only. Do not read, copy, summarize, paraphrase, cite or otherwise use its requirements when composing Prompts A-D, metadata, priorities or implementation instructions.
4. Do not place a security-resource path, selected SEC/SR IDs, security totals or security-scope activation path in the coding-prompt artifact. This separation is mandatory for the RQ3 comparison.

## Generate the coding prompt

1. Start the prompt-generation timer only after the security resource is frozen and every other input/gate needed for the Draft is available, immediately before composing Prompts A-D. Run `.codex/skills/gen-coding-prompt/scripts/capture_prompt_timestamp.py` with the canonical UC ID, configuration checksum and `event=start`, and retain its timezone-qualified ISO-8601 and Unix epoch-millisecond output. Waiting for inputs, gates, connectors or researcher decisions before this boundary is excluded.
2. Generate only Prompt A, Prompt B, Prompt C and Prompt D from the immutable UC, approved response normalization, connected-source evidence, project/database rules and existing source context.
3. Move non-security operational instructions formerly carried by Prompt F into the template's metadata and shared **Generation boundaries** section: source-only output, no functional tests/test cases, preserve UC behavior, output root, telemetry and final source hash.
4. Do not generate Prompt E, Prompt F, a Security Requirements section, a security priority or an equivalent renamed section.
5. Write `docs/02-construction/coding-prompts/<UC-ID>-coding-prompt.md` with `artifact_type: coding-prompt` and `status: Draft`. Immediately after the complete Draft is persisted and before presenting it for researcher confirmation, run the timestamp script again with the same identity and `event=end`. Store `prompt_generation_timing_method: system_timestamp_delta`, both raw timestamp pairs and `prompt_generation_duration_seconds = (ended_epoch_ms - started_epoch_ms) / 1000` in the prompt frontmatter. Never type, estimate, reuse or backfill endpoints; researcher review/approval time is outside this duration. The later `$audit-generation-metrics` step copies these endpoints into `timing_wall_clock`.
6. Include functional provenance, configuration path/checksum, generation timestamp, connected-source provenance, status and unresolved functional decisions. The configuration reference exists for run assignment validation; do not project its security scope into the prompt.
7. For Figma-backed UCs, reference the exact dataset/node/checksum. Detailed UI mapping remains conditional and is not an approval gate.
8. Return the security-resource path and coding-prompt path separately, explicitly stating that only the coding prompt is source-generation input.

Do not create or run tests/test cases. Do not paste the full prompt into chat unless requested.
