---
name: run-secure-aidlc
description: "Run the project's simplified four-step AI-DLC: use case, security coding prompt, source generation, and audit/repair. Use when students want an end-to-end workflow or need to resume a use case without learning enterprise AI-DLC roles, TAR/PRD artifacts, operations phases or test-case processes."
---

# Run Simplified Secure AI-DLC

Read `PROJECT_CONTEXT.md`, `docs/00-context/AI-DLC-ADAPTATION.md`, `docs/00-context/FILE-DRIVEN-WORKFLOW.md` and `references/workflow.md`.

1. **Use case:** Accept one readable `uc-*.md` file. Ask only about a missing decision that materially changes behavior, authorization, API or data.
2. **Security coding prompt:** Invoke `$gen-coding-prompt <use-case-path>`. If the security-point gate is missing, stop for `researcher_selected` or `all_catalog`. After the decision, resume generation of the security resource and Prompts A-F, then stop so the user can review/approve the generated prompt.
3. **Model selection gate and source code:** After prompt/schema approval, read `docs/00-context/MODEL-SELECTION-GATE.md`. If no confirmed model-selection artifact exists for this run, present its numbered choices and stop. Only after the researcher selects a complete configuration, invoke `$gen-source-code <prompt-path>`. It generates only under `finalsource/` using the FE/BE technical skills.
4. **Audit and repair:** Invoke `$audit-generation-metrics` and persist first-pass results before repair. If an evidenced error exists, invoke `$bug-fixing-sub-prompt` for one minimal repair iteration; it appends telemetry and audits again. Repeat with a new repair ID only while evidence supports another bounded attempt.

Do not introduce BA/Tech Lead/Tester role workflows, PRD/TAR bundles, an Operations phase, or tests/test cases. Never infer/default requested model fields or store them as `null`. Report only the current step, generated paths and the next action expected from the student.
