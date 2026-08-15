# Independent final-source evaluation result contract

Store one immutable evaluator directory per final-source run:

```text
docs/03-audit/security-tools/<UC-ID>/<run-id>/
  evaluation-summary.json
```

`evaluation-summary.json` is the sole persisted evaluator artifact. It records source integrity, runtime health, policy/lock identity, tool completion, normalized findings, counts and coverage limitations. Raw scanner output, execution logs and temporary files are deleted after normalization. Automated output never confirms a finding or assigns SR `met/unmet`; `no_finding_detected` is bounded to completed configured checks and is not a claim of vulnerability absence.
