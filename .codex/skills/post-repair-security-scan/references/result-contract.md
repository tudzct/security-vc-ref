# Post-repair security result contract

Store one immutable tool directory per UC run:

```text
docs/03-audit/security-tools/<UC-ID>/<run-id>/
  manifest.json
  semgrep.raw.json
  zap.raw.json
  findings.normalized.json
  security-metrics.json
```

`manifest.json` records source hashes before/after, Compose deployment/health status, researcher FE/API/Swagger URLs, the safe down command, central tool-version lock ID/checksum, effective tool image references/IDs, policy checksums, timestamps, exit codes and coverage limitations. Never store credentials or sensitive raw payloads.

`security-metrics.json` uses only the final repaired source and sets `evaluation_stage` to `post_repair`. Tool finding counts are supporting metadata. The scored unit is one frozen SR; multiple findings mapped to one SR do not create extra points.
