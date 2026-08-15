# Four-step artifact contract

| Step | Required input | Output | Researcher action |
|---|---|---|---|
| 1. Use case | `uc-*.md` based on TechnicalReport | normalized UC ID and frozen functional/AC baseline | clarify only blocking ambiguity |
| 2. Prompt | use-case path + security-point gate | templated selection artifact + security resource + tool-support JSON + human-readable approval Markdown + `*-security-coding-prompt.md` | approve all SR mappings, then approve prompt |
| 3. Model gate + code | approved prompt path + confirmed `model-selection.md` | `finalsource/fe` and/or `finalsource/be` | select model, then inspect generated result |
| 4. Audit/repair | source + telemetry/evidence | experiment audit + optional sub-prompts | supply missing manual estimates/decisions |
| 5. Post-repair tools | terminal repaired source + approved SAST/DAST policy | sanitized final-source tool evidence | review findings and explicitly approve any later source change |

There are only two researcher-facing commands:

```text
$gen-coding-prompt <use-case.md>
$gen-source-code <security-coding-prompt.md>
```

The audit and platform-specific skills are invoked automatically. Approved SAST/DAST runs only after the repair loop terminates; it does not participate in repair selection or mutate source.
