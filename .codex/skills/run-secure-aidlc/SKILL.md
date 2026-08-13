---
name: run-secure-aidlc
description: Run the project's simplified four-step AI-DLC: use case, security coding prompt, source generation, and audit/repair. Use when students want an end-to-end workflow or need to resume a use case without learning enterprise AI-DLC roles, TAR/PRD artifacts, operations phases or test-case processes.
---

# Run Simplified Secure AI-DLC

Read `PROJECT_CONTEXT.md`, `docs/00-context/AI-DLC-ADAPTATION.md`, `docs/00-context/FILE-DRIVEN-WORKFLOW.md` and `references/workflow.md`.

1. **Use case:** Accept one readable `uc-*.md` file. Ask only about a missing decision that materially changes behavior, authorization, API or data.
2. **Security coding prompt:** Invoke `$gen-coding-prompt <use-case-path>`. It creates both the security resource and Prompts A-F. Stop so the user can review/approve the generated prompt.
3. **Source code:** After approval, invoke `$gen-source-code <prompt-path>`. It generates only under `finalsource/` using the FE/BE technical skills.
4. **Audit and repair:** Invoke `$audit-generation-metrics`. If an evidenced error exists, create one minimal sub-prompt, repair, and audit again.

Do not introduce BA/Tech Lead/Tester role workflows, PRD/TAR bundles, an Operations phase, or tests/test cases. Report only the current step, generated paths and the next action expected from the student.

