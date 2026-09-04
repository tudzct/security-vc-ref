---
name: measure-uc-workflow-tokens
description: Measure observed end-to-end Codex model-token usage for one use-case workflow from explicit session and turn evidence, including prompt, generation, audit, repair, runtime and finalization turns. Use when a researcher asks for total UC token consumption or before experiment metrics/report finalization; do not convert tool runtime into tokens or estimate missing telemetry.
---

# Measure UC Workflow Tokens

Measure one UC run from Codex JSONL telemetry without estimating tokens from text length. This skill records an observed-post-run workflow metric; it does not replace unavailable effective runner telemetry.

## Scope

Use two distinct totals:

- `tokens.whole_uc_total` remains the canonical generation metric: initial source generation plus every recorded repair sub-prompt.
- `tokens.workflow_total` is the end-to-end model-token total across every selected user turn needed to complete the UC workflow, including prompt generation, approvals/gates, source generation, audit, repairs, runtime verification and finalization.

Tool execution is not itself token usage. Tool arguments and results count only when the model emits or reads them through a model call. Preserve tool-call count and wall-clock time as separate metrics.

## Workflow

1. Read the active run JSON, run activation, approved prompt and repair list. Resolve the exact UC and run ID.
2. Identify every Codex session file containing turns for the run. Never use “latest” as final evidence.
3. Run `scripts/measure_uc_tokens.py list --session <session.jsonl>` for each candidate session. Do not retain full message text; use turn IDs, timestamps and message hashes. Select the session that contains the actual UC workflow, not the current metrics/conversation session.
4. Build a temporary selection JSON following [references/selection-schema.md](references/selection-schema.md). It must bind to the canonical run JSON and prove the first and terminal selected messages using UC-specific text markers. Include every contiguous in-scope turn from workflow start through terminal finalization. Record every exclusion inside the bounded interval with a non-empty reason.
5. Run `scripts/measure_uc_tokens.py measure --selection <selection.json> --output <result.json>`.
6. Review diagnostics. Reject missing turns, duplicate selections, zero-telemetry selected turns, malformed cumulative counters, a UC/run mismatch, or a missing workflow-evidence marker. Never repair a gap by estimating tokens. A session containing only a token-measurement, report, ccusage comparison, or unrelated Git turn is not eligible evidence for the UC.
7. Run measurement only after the terminal UC workflow turn has completed. Perform it in a separate post-run metrics turn; that observation/reporting turn is outside the measured scope so the metric does not recurse into itself.
8. Copy the result's public-safe provenance, selected turns, phase breakdown and totals into `tokens.workflow_observation` in the canonical run JSON. Set:
   - `tokens.workflow_input` from `totals.input_tokens`;
   - `tokens.workflow_output` from `totals.output_tokens`;
   - `tokens.workflow_total` from `totals.total_tokens`;
   - `tokens.workflow_tool_calls` from `totals.tool_call_count`.
9. Invoke `$audit-generation-metrics`, run its deterministic calculator, and render the experiment table only when requested.

## Selection Rules

- Start with the first user turn that initiates the UC workflow being measured. For the end-to-end metric this may be `$run-secure-aidlc` or `$gen-coding-prompt`; for source-generation-only measurement it begins at `$gen-source-code`. Its message must carry the selected UC-specific start markers.
- End with the turn that freezes/finalizes the canonical run after audit, repair and runtime verification.
- Exclude the later post-run token-measurement/reporting turn from the measured scope; otherwise the total has no stable stopping point.
- Include researcher approvals and follow-up turns when they are required to advance this UC.
- Exclude unrelated work and other UCs even when they share a session; record the exclusion reason.
- Assign exactly one phase to every selected turn. Do not choose turns based on whether their outcome improves the result.
- When a single turn spans several phases, assign its primary phase and retain it as one indivisible telemetry unit. Do not invent a per-phase split.

## Invariants

- Use cumulative `total_token_usage` deltas and the runner-provided `total_tokens` field.
- Cached input is a subset of input; reasoning output is a subset of output. Never add either again to total tokens.
- Record session basename and SHA-256-at-measurement plus a checksum of the selected public evidence, not the absolute user profile path or message contents, in public artifacts.
- Store `observed_post_run` provenance explicitly. It may supplement but must not silently backfill unavailable effective telemetry.
- Do not create or run functional tests or test cases.
