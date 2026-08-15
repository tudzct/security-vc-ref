---
name: run-secure-aidlc
description: "Run the research product's simplified four-step AI-DLC: use case, security coding prompt, source generation, and audit/repair. Use when researchers want an end-to-end workflow or need to resume a use case without adopting enterprise AI-DLC roles, TAR/PRD artifacts, operations phases or test-case processes."
---

# Run Simplified Secure AI-DLC

Read `PROJECT_CONTEXT.md`, `docs/00-context/AI-DLC-ADAPTATION.md`, `docs/00-context/FILE-DRIVEN-WORKFLOW.md`, `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md` and `references/workflow.md`.

1. **Use case:** Accept one readable `uc-*.md` file. Ask only about a missing decision that materially changes behavior, authorization, API or data.
2. **Unified configuration and security-scope activation:** Collect researcher identity, UC security scope, audit design and planned run assignments once in a unified experiment configuration. Run `scripts/validate_experiment_configuration.py` and require `status: Confirmed` before activation. Invoke `$gen-coding-prompt <use-case-path>`. Activate and project only the selected UC security scope before Prompt E. Codex/AI then proposes mappings and validation evidence in the Draft SR tool-support JSON and human-readable approval Markdown; the researcher analyzes them and is the sole approver. Generate Prompts A-F only after every selected SR is researcher-approved as supported, the JSON validator succeeds and the Markdown sign-off matches.
3. **Run/model activation and source code:** After prompt/schema approval, read `docs/00-context/MODEL-SELECTION-GATE.md`. Select exactly one configured `run_id`; require its run-specific model-selection projection and validate model, replicate, run order and audit protocol against the unified configuration. Only then invoke `$gen-source-code <prompt-path>`. It generates only under `finalsource/` using the FE/BE technical skills.
4. **Audit and repair:** Invoke `$audit-generation-metrics` and persist initial generation telemetry/evidence before repair, without publishing a security score. If an evidenced error exists, invoke `$bug-fixing-sub-prompt` for one minimal repair iteration and append telemetry. Repeat with a new repair ID only while evidence supports another bounded attempt.
5. **Post-repair security evaluation:** Only after step 4 reaches a terminal state, invoke `$post-repair-security-scan` once against the final source and isolated runtime. Its normalized SR verdict is the run's only security score. Preserve source hashes and never start another repair without explicit researcher approval.

Do not introduce BA/Tech Lead/Tester role workflows, PRD/TAR bundles, an Operations phase, or tests/test cases. Never infer/default requested model fields or store them as `null`. Report only the current step, generated paths and the next action expected from the researcher.
