---
name: run-secure-aidlc
description: "Run the research product's simplified four-step AI-DLC: use case, security coding prompt, source generation, and audit/repair. Use when researchers want an end-to-end workflow or need to resume a use case without adopting enterprise AI-DLC roles, TAR/PRD artifacts, operations phases or test-case processes."
---

# Run Simplified Secure AI-DLC

Read `PROJECT_CONTEXT.md`, `docs/00-context/AI-DLC-ADAPTATION.md`, `docs/00-context/FILE-DRIVEN-WORKFLOW.md`, `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md` and `references/workflow.md`.

1. **Use case:** Accept one readable `uc-*.md` file. Ask only about a missing decision that materially changes behavior, authorization, API or data.
2. **Unified configuration and security-scope activation:** Collect researcher identity, UC security scope, audit design and planned run assignments once in a unified experiment configuration. Run `scripts/validate_experiment_configuration.py` and require `status: Confirmed` before activation. Invoke `$gen-coding-prompt <use-case-path>`. Activate and project only the selected UC security scope before Prompt E. Generate Prompts A-F from the UC and security resource without reading or depending on security-tool rules, mappings, fixtures or approval.
3. **Run/model activation and source code:** After prompt/schema approval, read `docs/00-context/MODEL-SELECTION-GATE.md`. Select exactly one configured `run_id`; require its run-specific model-selection projection and validate model, replicate, run order and audit protocol against the unified configuration. Only then invoke `$gen-source-code <prompt-path>`. It generates only under `finalsource/` using the FE/BE technical skills.
4. **Audit and repair:** Invoke `$audit-generation-metrics` and persist initial generation telemetry/evidence before repair. If an evidenced generation-audit error exists, invoke `$bug-fixing-sub-prompt` for one minimal repair iteration and append telemetry. Repeat with a new repair ID only while evidence supports another bounded attempt. Never consume evaluator findings.
5. **Generation completion:** End the AI-DLC when step 4 reaches a terminal state and freeze the final source hash. Independent security-tool evaluation is a separate subsequent workflow; it is not invoked by this orchestrator and cannot trigger another repair in this run.

Do not introduce BA/Tech Lead/Tester role workflows, PRD/TAR bundles, an Operations phase, or tests/test cases. Never infer/default requested model fields or store them as `null`. Report only the current step, generated paths and the next action expected from the researcher.
