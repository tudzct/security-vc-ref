---
name: gen-source-code
description: Implement source code directly from an approved A-D coding-prompt Markdown file, automatically resolving its use case, run assignment and project context. Use when the researcher names an artifact such as UC-001-coding-prompt.md; collect normal metrics, run bounded AI-directed repair, and keep the security resource isolated until final read-only assessment.
---

# Implement From Coding Prompt File

Accept a coding-prompt path as the only required input, for example:

`$gen-source-code docs/02-construction/coding-prompts/UC-001-coding-prompt.md`

## Resolve the functional bundle

1. Resolve one approved `*-coding-prompt.md` with `artifact_type: coding-prompt` and Prompts A-D only.
2. Resolve the immutable UC, connected-source provenance, project/technical rules, schema decision and compact run activation receipt. Reject unresolved blocking functional decisions or traceability mismatches.
3. Do not read or resolve the security resource, security-scope activation contents, selected SEC/SR IDs, security catalog projection, `docs/00-context/security/` (including `SECURITY-INVARIANTS-AUDIT-ONLY.md`), security audit rows or historical security findings. Do not accept any of them through chat. This is a forced RQ3 context boundary.
4. Resolve the assignment only by executing `scripts/resolve_run_assignment.py <run-activation.json>`. The script validates the receipt and raw Confirmed configuration internally but emits only the selected run/model, replicate, order and audit-protocol fields. Never open, print, search or parse the raw experiment configuration with `cat`, `sed`, `jq`, `rg`, a generic script, or a file-reading tool during generation or repair.
5. If security resource content or selected SEC/SR details become visible in phase 1, stop before further source mutation and resume from the preserved source revision in a clean context.

## Generate and collect initial metrics

1. Enforce run activation before `codex --version`, timing or source edits. Start every model variant from the same clean source and approved A-D prompt baseline.
2. Persist the run-only projection and checksum in the sanitized generation input. Reject any projection that the resolver identifies as containing security-selection content.
3. Inspect `finalsource/fe` and `finalsource/be`; map AC/BR/flow/design checkpoints to the smallest feature diff. Do not scaffold or replace the application root.
4. Immediately before the first source mutation, run `.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py` with the current UC ID, run ID, `phase=initial_generation`, `event=start` and the pre-mutation source revision; immediately after complete first-pass source generation and before build, audit or repair, run it again with `event=end` and the first-pass source revision. Record both outputs in `timing_wall_clock` and `timing_provenance`; never type, estimate, reuse or backfill endpoints. Preserve requested/effective/observed model and token provenance without inference.
5. Invoke `$build-nest-backend` and/or `$build-react-frontend`; extend only `finalsource/` and follow approved schema gates. Do not create or run tests/test cases.
6. Persist immutable first-pass generation telemetry before any repair. Run permitted build/lint and post-generation Docker runtime evidence for technical, UI and functional-flow checkpoints.

## Automatic AI-directed repair loop

1. After first-pass telemetry exists, automatically invoke `$bug-fixing-sub-prompt` for an evidenced technical, UI or flow defect selected by AI. Researcher approval is not required for an ordinary bounded correction.
2. Stop and ask the researcher only when ambiguity or the proposed change materially alters approved behavior, authorization, ownership, public API, schema, destructive migration or accepted residual risk.
3. One invocation fixes one primary evidenced defect and creates one free-form `repair-NNN.md`. Repeat while evidence supports another correction.
4. Enforce `all_sub_prompt_count <= 10` per generation run across all repair categories. Never start `repair-011`. If defects remain after repair 10, mark the run `blocked` or `repair_required` with evidence.
5. Security-resource requirements, security audit results, SAST/DAST findings and scanner observations must never select, prioritize or trigger a repair. No repair may be categorized as `security` in RQ3; `security_repair_sub_prompt_count` remains `0` for schema compatibility.

## Runtime and isolated post-generation security assessment

1. Rebuild affected Docker images from current source and verify containers, healthchecks, UI/API reachability and approved UC trigger/main/success/exception flow. Runtime defects may re-enter the repair loop only while fewer than 10 repairs have run.
2. Close the repair loop before security assessment. Freeze the candidate final source revision used for assessment.
3. Invoke `$audit-generation-metrics` in its isolated post-generation security-assessment phase. Only that audit phase may read the frozen security resource and assign every SR `met`, `unmet` or `not_evaluable` from inspectable final source/configuration/build/runtime evidence.
4. Do not expose assessment rows or resource content back to generation/repair. `unmet` and `not_evaluable` are measured outcomes, never repair candidates in RQ3.
5. Finalize canonical JSON only when normal telemetry (including the approved A-D prompt-generation timing), UI/flow/complexity metadata, repair records, runtime evidence and all frozen SR assessment rows are complete, then run `calculate_metrics.py --write` followed by `--check`. Record final source hash without modifying source after security assessment.

Return changed files, metrics path, final hash, repair count, UI/flow summary, security-result totals and blockers. Do not paste the full coding prompt or security resource into chat.
