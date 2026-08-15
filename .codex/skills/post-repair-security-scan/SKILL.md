---
name: post-repair-security-scan
description: Independently evaluate frozen final source/runtime for OWASP Top 10:2025 A01/A02 findings with approved Semgrep/ZAP policies after generation and repair are complete. Never participate in prompting, source generation, audit repair, or functional test-case generation.
---

# Run Independent Final-source Security Evaluation

Read `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/security/SECURITY-TOOL-EVALUATION.md`, the approved comparison-group evaluation policy, `security-tools/compose.security-scan.yaml` and `references/result-contract.md`.

1. Require the generation/audit/repair workflow to be terminal: `completed`, `completed_with_unresolved` or `blocked_recorded`. Require its recorded final source hash. Reject active or ambiguous generation state.
2. Require an Approved policy under `security-tools/evaluation-policies/`. Validate A01/A02-only scope, comparison-group identity, researcher decision, pinned central version lock, policy checksums, rule allowlists, classification mappings and explicit coverage limitations. This policy is evaluator input only and must not be linked from a UC security resource or coding prompt.
3. Run `.codex/skills/post-repair-security-scan/scripts/run_post_repair_scan.py` from the repository root with `--policy` and `--frozen-source-hash`. Use `--source-run-id` when the immutable evaluator artifact ID differs from the generation run ID. It builds the isolated final runtime, waits for health, records researcher URLs, verifies the supplied frozen source hash, runs Semgrep/ZAP read-only, and writes only under `docs/03-audit/security-tools/<UC-ID>/<evaluation-id>/`.
4. Semgrep/ZAP must not modify source/configuration/prompt/generation audit. Never invoke `$bug-fixing-sub-prompt` or another generation component from a finding. Any later remediation requires a distinct researcher-authorized run.
5. Normalize configured A01/A02 rule results. New scanner alerts are `potential_finding` pending researcher triage. Do not automatically emit `confirmed_finding`, SR `met`, SR `unmet`, or a claim that A01/A02 is absent.
6. Keep static rule/coverage declarations canonical in the checksum-bound policy. Record tool completion plus observed target/context/probe coverage in the compact schema-version-4 `evaluation-summary.json`; validate it with `scripts/validate_evaluation_summary.py`. When a coverage unit cannot be assessed, record `not_evaluable`. Preserve outside-policy alerts as `unscored_observation` when available.
7. Leave the healthy Compose stack running for researcher inspection and return URLs, the safe non-volume down command, source-unchanged result, manifest, normalized findings and coverage summary. Redact credentials, tokens, cookies and sensitive request/response bodies.

Do not create functional tests/test cases. Report only what the frozen policy and observed coverage support.
