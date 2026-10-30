# UC-05 repair-001 — Restore captured Inter typography

## Run context
- Parent: docs/02-construction/coding-prompts/UC-05-security-coding-prompt.md (Approved)
- Run: 100ms-uc05-20261028-01-r1; category ui; trigger ui_review.
- Requested model: gpt-6.1-sol / high / standard; effective model and tokens unavailable from runner.
- Error fingerprint: uc05-figma-font-family-suffix-fallback
- Evidence: docs/03-audit/UC-05/100ms-uc05-20261028-01-r1/ui-perceptual-comparison.json reports frame6064:79300 SSIM0.519872; its runtime screenshot visibly uses serif while frozen reference uses Inter.
- Source revision before: sha256:84964389adad144b289caf041aecbbdb856ce6379d3fa470071b7436a7ced8f9
- Timing: system_timestamp_delta; start 2026-10-28T18:12:06.147+07:00 / 1793185926147.
- Affected requirements: approved Prompt B captured typography and >=0.90 similarity; no direct frozen SR repair.

## Objective and root cause
The three newly translated desktop contexts retain Figma family suffixes Inter:Semi_Bold and Inter:Regular, which are not installed CSS font families. Preserve the captured weight classes and use the existing locally loaded Inter family, as the reused preview components do.

## Boundaries
Change only those three desktop component family utilities. Do not change geometry, copy, behavior, authorization, API, schema, dependencies, immutable dataset or first-pass metrics. Do not create/run tests or test cases. Rebuild/lint the affected FE, rebuild/start current FE image and remeasure the changed reference states before ending this repair timer. Append evidence/timing through audit-generation-metrics and preserve immutable first_pass_security.
