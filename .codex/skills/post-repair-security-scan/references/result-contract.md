# Independent final-source evaluation result contract

Store one immutable evaluator directory per final-source run:

```text
docs/03-audit/security-tools/<UC-ID>/<run-id>/
  manifest.json
  semgrep.raw.json
  zap.raw.json
  findings.normalized.json
  evaluation-summary.json
```

`manifest.json` records frozen/before/after source hashes, runtime health, URLs, comparison-group policy ID/checksum, central tool lock, effective images, tool statuses, enabled rule IDs and coverage declarations.

`findings.normalized.json` contains configured A01/A02 observations initially marked `potential_finding`; outside-policy alerts may be retained as `unscored_observation`. Automated output never confirms a finding and never assigns SR `met/unmet`.

`evaluation-summary.json` reports counts by category/tool and explicit coverage limitations. `no_finding_detected` is bounded to completed configured checks and is not a claim of vulnerability absence.
