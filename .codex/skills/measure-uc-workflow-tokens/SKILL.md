---
name: measure-uc-workflow-tokens
description: Measure observed end-to-end Codex model-token usage for one use-case workflow from explicit session and turn evidence, including prompt, generation, audit, repair, runtime and finalization turns. Use when a researcher asks for total UC token consumption or before experiment metrics/report finalization; do not convert tool runtime into tokens or estimate missing telemetry.
---

# Measure UC Workflow Tokens

Measure one UC run from Codex JSONL telemetry without estimating tokens from text length. This skill records an observed-post-run workflow metric; it does not replace unavailable effective runner telemetry.

## Scope

Use two distinct totals:

- `tokens.whole_uc_total` remains the canonical generation metric: initial source generation plus every recorded repair sub-prompt.
- `tokens.workflow_total` is the end-to-end model-token total across every selected workflow turn needed to complete the UC workflow, including prompt generation, approvals/gates, source generation, audit, repairs, runtime verification, explicit headless continuations and finalization.

Tool execution is not itself token usage. Tool arguments and results count only when the model emits or reads them through a model call. Preserve tool-call count and wall-clock time as separate metrics.

## Workflow

1. Read the active run JSON, run activation, approved prompt and repair list. Resolve the exact UC and run ID.
2. Identify every Codex session file containing turns for the run. Never use “latest” as final evidence.
3. Run `scripts/measure_uc_tokens.py list --session <session.jsonl>` for each candidate session. Add `--include-preview` only for local scope review. Do not retain full message text; use turn IDs, timestamps and message hashes. Select the session that contains the actual UC workflow, not the current metrics/conversation session. The CLI emits UTF-8 on Windows; use the bundled Python runtime if the host launcher is unavailable.
4. Build a temporary selection JSON following [references/selection-schema.md](references/selection-schema.md). It must bind to the canonical run JSON and prove the first and terminal selected messages using UC-specific text markers. Include every contiguous in-scope turn from workflow start through terminal finalization. Record every exclusion inside the bounded interval with a non-empty reason. A completed task with token telemetry but no user message is selectable only as an explicit continuation whose `continuation_of` equals the raw immediately preceding turn ID. When that predecessor is an interrupted usage-limit task with no token update, no tool call and no telemetry error, retain it as an excluded `gap_kind: usage_limit`; the extractor verifies the zero-token gap from raw telemetry and does not add elapsed time or synthetic tokens.
5. Run `scripts/measure_uc_tokens.py measure --selection <selection.json>` for a preview. Schema 4 binds the observation to the finalized source and time, retains public workflow anchors, distinguishes user and continuation turns, and freezes the telemetry prefix through each selected terminal turn. The extractor checks that selected logical turn chains cover the recorded prompt/source/repair/finalization intervals. It rejects incomplete turns, unbound continuations, counter resets, unproven initial counters, malformed telemetry and missing input/output/total counters. Never use `last_token_usage` as a fallback for a counter reset.
6. Review scope as well as arithmetic. Unrelated cleanup/Git/report turns must be excluded with a reason; a phase label does not prove a turn belongs to the UC. Do not automatically take the last session turn as the workflow terminal. Across sessions, select chronological, non-overlapping intervals and explain omissions inside each interval. A session containing only a token-measurement, report, ccusage comparison, or unrelated Git turn is not eligible evidence for the UC. Reject a gap rather than estimating tokens.
7. Run measurement only after the terminal UC workflow turn has completed. Perform it in a separate post-run metrics turn; that observation/reporting turn is outside the measured scope so the metric does not recurse into itself.
8. Persist a new run with `scripts/measure_uc_tokens.py measure --selection <selection.json> --write-run`. This atomically writes the observation and all four `tokens.workflow_*` aggregates, then reads and validates the saved JSON. Do not manually copy, reserialize, edit phase labels, or recalculate checksums in PowerShell. Existing historical observations are read-only: export a new measurement with `--output <temporary-result.json>` for review instead of overwriting them. An exported measurement is not a replacement canonical run.
9. Run `scripts/measure_uc_tokens.py verify --run <run.json> --session-root <authorized-session-directory>` to replay raw telemetry and anchors, then the audit calculator with `--check`. The calculator validates observation checksum, per-turn input/output, phase totals and top-level totals; it never silently repairs a bad observation. Verification without `--session-root` checks retained integrity only and must not be described as raw replay. Render an experiment table only when requested.

## Selection Rules

- Start with the first user turn that initiates the UC workflow being measured. For the end-to-end metric this may be `$run-secure-aidlc` or `$gen-coding-prompt`; for source-generation-only measurement it begins at `$gen-source-code`. Its message must carry the selected UC-specific start markers.
- End with the turn that freezes/finalizes the canonical run after audit, repair and runtime verification.
- Resolve that endpoint autonomously from the existing completed assistant response and raw turn evidence. Do not ask the researcher for an extra finalization/approval message or extend the interval to a later token-measurement turn. Missing `finalized_at` or a hash absent from the completion response is not a reason to add a gate: keep the missing timestamp null, bind the source hash from the canonical run, and use the existing run-specific completion response as the terminal anchor.
- Exclude the later post-run token-measurement/reporting turn from the measured scope; otherwise the total has no stable stopping point.
- Include researcher approvals and follow-up turns when they are required to advance this UC.
- Exclude unrelated work and other UCs even when they share a session; record the exclusion reason.
- Assign exactly one phase to every selected turn. Do not choose turns based on whether their outcome improves the result.
- When a single turn spans several phases, assign its primary phase and retain it as one indivisible telemetry unit. Do not invent a per-phase split.
- A source-generation turn that also audits and repairs remains primarily `initial_source_generation`; its whole-turn token total must not be presented as the cost of an individual repair.
- A generic approval can terminate the workflow when the same completed turn's assistant response contains UC/run-specific finalization evidence; set the terminal anchor's `message_source: assistant` and concrete `required_terms`. Inspect the actual response, not an assumed interpretation of "approve".

## Invariants

- Use cumulative `total_token_usage` deltas and the runner-provided `total_tokens` field.
- A usage-limit interruption may bridge a continuation only when the raw predecessor is an incomplete user task with zero token updates, zero tool calls, zero usage counters and no telemetry errors. Retain that predecessor in `excluded_turns`; never delete or rewrite it.
- Cached input is a subset of input; reasoning output is a subset of output. Never add either again to total tokens.
- Record session basename and SHA-256-at-measurement plus a checksum of the selected public evidence, not the absolute user profile path or message contents, in public artifacts.
- Store `observed_post_run` provenance explicitly. It may supplement but must not silently backfill unavailable effective telemetry.
- Missing generation/repair telemetry remains `null` with a reason. A whole-turn workflow token count spanning generation, audit, repairs and runtime cannot be divided into exact per-phase generation/repair token totals.
- Schema 2 observations can be checked for retained integrity and replayed where raw sessions exist, but do not contain the schema 3+ workflow anchors. Schema 3 remains valid historical user-turn evidence. New schema 4 observations additionally retain explicit continuation bindings. A changed whole-file session hash may result from later appended turns; schema 3+ validates the frozen prefix. Missing or changed prefix bytes cannot be repaired by updating a hash.
- Do not create or run functional tests or test cases.
