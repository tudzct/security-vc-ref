# Four-step artifact contract

| Step | Required input | Output | Researcher action |
|---|---|---|---|
| 1. Use case | immutable active Clicon `uc-*.md` imported from `resource/clicon-spec/` | normalized UC ID and frozen functional/AC baseline | clarify only blocking ambiguity |
| 2. Prompt | use-case path + Confirmed unified configuration | security activation JSON + isolated security resource JSON + `*-coding-prompt.md` containing A-D only | approve prompt |
| 3. Run activation + code | approved prompt + `run-activation.json` | `finalsource/fe` and/or `finalsource/be` | activate configured run, then inspect generated result |
| 4. Repair and measurement | source + non-security telemetry/evidence, then isolated security resource | canonical experiment JSON + up to 10 exact AI-authored repair prompts | supply only material decisions or missing estimates |

There are only two researcher-facing commands:

```text
$gen-coding-prompt <use-case.md>
$gen-source-code <coding-prompt.md>
```

The audit and platform-specific skills are invoked automatically. Generation and repair never read the security resource. After the repair loop is closed, an independent read-only assessment produces security metrics and cannot mutate source or trigger another repair.
