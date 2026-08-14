# Four-step artifact contract

| Step | Required input | Output | Student action |
|---|---|---|---|
| 1. Use case | `uc-*.md` based on TechnicalReport | normalized UC ID and frozen functional/AC baseline | clarify only blocking ambiguity |
| 2. Prompt | use-case path + security-point gate | selection artifact + security resource + `*-security-coding-prompt.md` | choose selection mode, then review and set `status: Approved` |
| 3. Model gate + code | approved prompt path + confirmed `model-selection.md` | `finalsource/fe` and/or `finalsource/be` | select model, then inspect generated result |
| 4. Audit/repair | source + telemetry/evidence | experiment audit + optional sub-prompts | supply missing manual estimates/decisions |

There are only two user-facing commands:

```text
$gen-coding-prompt <use-case.md>
$gen-source-code <security-coding-prompt.md>
```

The audit and platform-specific skills are invoked automatically.
