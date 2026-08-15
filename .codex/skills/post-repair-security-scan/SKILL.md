---
name: post-repair-security-scan
description: Run researcher-approved Semgrep SAST and OWASP ZAP DAST only after a UC repair loop reaches a terminal state, normalize findings to frozen SR IDs, and persist final post-repair security metrics without mutating source. Use after gen-source-code/bug-fixing-sub-prompt finishes and before experiment export to Google Sheets; do not use before or between repairs.
---

# Run Post-repair Security Scan

Read `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/SR-TOOL-SUPPORT-GATE.md`, the approved SR tool-support artifact, the current audit/repair record, `security-tools/compose.security-scan.yaml` and `references/result-contract.md`.

1. Require a terminal repair-loop status: `completed`, `completed_with_unresolved` or `blocked_recorded`. Reject an active or ambiguous repair loop.
2. Require `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json` with `status: Approved`. Every selected SR must be researcher-approved as `supported`, with at least one Semgrep rule ID or ZAP alert/check ID and an explicit decision policy. Stop on `pending_validation`, partial or unsupported mappings; never default support.
3. Require pinned Semgrep and ZAP image tags/digests and record their effective image IDs. Reject `latest`, `stable`, `weekly` or another floating tag for an experiment run.
4. Run `scripts/run_post_repair_scan.py` from the repository root. It hashes `finalsource/` before and after, invokes the Docker Compose scan services, accepts ZAP finding exit codes 1/2 as completed scans, and writes only under `docs/03-audit/security-tools/<UC-ID>/<run-id>/`.
5. Treat Semgrep/ZAP as read-only evaluators. Semgrep mounts source and policy read-only; ZAP sees only the isolated Docker runtime. Disable autofix. Never modify source/config/prompt/audit from a finding and never start a repair without a new explicit researcher approval.
6. Normalize raw outputs with `scripts/normalize_scan_results.py`. Map only approved tool IDs to SR IDs. A selected SR is `met` only when all researcher-required tool reports completed with adequate coverage and no mapped confirmed finding; it is `unmet` when a mapped finding exists; otherwise it is `not_evaluable`.
7. Write final `security` metrics with `evaluation_stage: post_repair`. There is no separate first-pass security score. Preserve generation/repair time, token and sub-prompt telemetry, but do not retain or export a competing pre-repair security verdict.
8. Return artifact paths, tool execution status, source unchanged result, SR totals and blockers. Redact credentials, tokens, cookies and sensitive request/response bodies.

Do not create functional test cases. Do not claim absence of vulnerabilities beyond the approved SR mappings and recorded scan coverage.
