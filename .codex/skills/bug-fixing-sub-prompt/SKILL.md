---
name: bug-fixing-sub-prompt
description: Automatically repair one evidenced technical, UI or functional-flow defect in generated source, persist the exact AI-authored repair prompt, and append telemetry. Use only after first-pass metrics; never use security resources/findings as repair input and never exceed 10 repairs per run.
---

# Execute One AI-authored Repair Prompt

Read the approved A-D coding prompt, current non-security audit/evidence, current source/diff, `references/repair-contract.md`, affected neutral FE/BE skill and metrics skill. There is no repair template in RQ3.

## Preconditions

1. Require persisted immutable first-pass generation telemetry.
2. Require reproducible syntax, compile, lint, runtime, UI or functional-flow evidence.
3. Require current `all_sub_prompt_count < 10`; otherwise stop the loop without source mutation.
4. Do not read security resources, SEC/SR selections, `docs/00-context/security/` (including `SECURITY-INVARIANTS-AUDIT-ONLY.md`), security assessment rows, SAST/DAST findings or scanner observations.
5. Ask the researcher only when the change requires a material decision about approved behavior, authorization, ownership, public API, schema, destructive migration or accepted residual risk. Ordinary bounded repairs are automatic.
6. Require a checksum-verified run-only projection produced by `$gen-source-code`'s `scripts/resolve_run_assignment.py`; never open the raw experiment configuration to obtain repair model fields.
7. If security resource content or selected SEC/SR details become visible in the repair context, stop before creating or executing a repair prompt and resume from the preserved source revision in a clean context.

## Execute one iteration

1. Assign the next stable `repair-NNN`; one invocation equals one repair record.
2. Classify it as `technical`, `ui` or `flow`. Category `security` and trigger `security_review`/`sca` are prohibited in RQ3.
3. Resolve only the repair model/run assignment fields from the Confirmed configuration and capture the automatic start timestamp.
4. AI composes a concise free-form repair prompt from the observed evidence, current source revision, affected AC/BR/flow/design IDs, objective, boundaries and non-goals. Persist the exact executed text at `docs/02-construction/implementation/<UC-ID>/sub-prompts/<repair-ID>.md`; do not instantiate any template.
5. Identify root cause, invoke `$build-react-frontend` and/or `$build-nest-backend`, and make the smallest coherent correction under `finalsource/`.
6. Rerun only the evidence that exposed the defect plus the smallest relevant build/lint/runtime/UI/flow check. Do not create or run tests/test cases.
7. Capture the automatic end timestamp and available model/token telemetry, append one repair record, and update non-security evidence. A later defect requires a new invocation.

## Stopping and metrics

- Stop when resolved, evidence is insufficient, a researcher decision is required, the same fingerprint remains after three consecutive attempts, or repair 10 completes.
- Never combine unrelated defects to evade the limit.
- Preserve every exact free-form repair prompt and telemetry record.
- Every invocation increments `all_sub_prompt_count`; `security_repair_sub_prompt_count` remains `0`.
- Security assessment occurs only after this loop closes and cannot reopen it.
