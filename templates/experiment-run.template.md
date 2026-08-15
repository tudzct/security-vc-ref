# Use-case generation audit

## Identification

- Run ID:
- Unified experiment configuration ID/path/checksum:
- Comparison group ID and researcher ID:
- Id / Use case ID:
- Tên use case / Use case name:
- Replicate index and run order:
- Audit protocol (`fixed`, `matched` or `cross`):
- Security-point selection mode (`researcher_selected` or `all_catalog`):
- Security-point selection artifact:
- Input-bundle/code revision:
- Confirmed model-selection artifact:
- Run-specific model-selection projection:
- Model-selection gate version: `2`
- Generation model requested label:
- Generation requested model ID / reasoning effort / reasoning mode:
- Generation effective model ID / snapshot / reasoning effort:
- Generation model observed post-run evidence (if any; does not backfill effective):
- Audit requested model ID / reasoning effort / reasoning mode:
- Audit effective model ID / snapshot / reasoning effort:
- Codex client pre-generation version (`codex --version` exact output):
- Codex client observed post-run version (if pre-generation capture was missed):
- Model configuration key:
- Other model/sampling parameters or unavailable reason:
- UC complexity level and score:
- Complexity rationale:

## Generation efficiency

- Timing method: `system_timestamp_delta`
- First generation automatic ISO/epoch-ms start and end (first source mutation through completed first-pass source generation; excludes build/audit/repair):
- First generation derived duration seconds:
- Tổng số bug-fixing sub-prompt / All sub-prompt count:
- Số sub-prompt sửa lỗi bảo mật / Security repair sub-prompt count:
- Duration of each sub-prompt (`repair-NNN`: automatic ISO/epoch-ms start/end and derived duration seconds):
- Total all-repair duration seconds (derived from every repair duration; `null` if incomplete):
- Total security repair duration seconds:
- Initial input/output/total tokens:
- Repair input/output/total tokens by iteration:
- Repair model ID / snapshot / reasoning effort by iteration:
- Total tokens for all sub-prompts:
- Total tokens for whole UC:
- Token telemetry source and unavailable reason:

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---:|---:|---:|---:|---|---|
| | | | | | | | | | | | |

## Manual baseline

- Expert 1 estimate (minutes, name/role/assumptions):
- Expert 2 estimate (minutes, name/role/assumptions):
- Expert 3 estimate (minutes, name/role/assumptions):
- Median manual estimate minutes:

## Supporting quality metrics

- UI accuracy percentage, rubric and evidence:
- Flow accuracy percentage, rubric and evidence:

## Post-repair security scoring

| Category | Total security points | Met after repair | Unmet after repair | Not evaluable | Coverage percent |
|---|---:|---:|---:|---:|---:|
| A01:2025 Broken Access Control | | | | | |
| A02:2025 Security Misconfiguration | | | | | |
| A03:2025 Software Supply Chain Failures | | | | | |
| Overall | | | | | |

### Security requirement evidence matrix

| SR ID | SEC ID | Catalog ID | OWASP category | Security Evaluation Criterion | Point | Post-repair status | Achieved point | Approved SAST/DAST evidence | Finding/uncertainty reason |
|---|---|---|---|---|---:|---|---:|---|---|---|---|
| | | | | | 1 | | | | |

The approved SR list is immutable. Every selected SR is one point. Security is scored once on the final repaired source; partial or mapped violated implementation is `unmet`, not a fractional point.

## Audit provenance

- Audit time and auditor:
- Unknown/unavailable fields and reason:
- Artifact paths:

## Third-party security-tool evidence

- Repair-loop terminal status and time:
- Final source revision/hash before tools:
- SAST tool/version/policy checksum, execution status and sanitized artifact paths:
- DAST tool/version/policy checksum, isolated target, execution status and sanitized artifact paths:
- Final source revision/hash after tools and unchanged check:
- Coverage limitations, untriaged findings and researcher-approval status:

Tool evidence supplies the single post-repair security verdict. Findings must not trigger source/configuration changes without a new explicit researcher approval.
