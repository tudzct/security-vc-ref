# Use-case generation audit

## Identification

- Run ID:
- Id / Use case ID:
- Tên use case / Use case name:
- Replicate index and run order:
- Audit protocol (`fixed`, `matched` or `cross`):
- Input-bundle/code revision:
- Generation model requested label:
- Generation requested model ID / reasoning effort / reasoning mode:
- Generation effective model ID / snapshot / reasoning effort:
- Audit requested model ID / reasoning effort / reasoning mode:
- Audit effective model ID / snapshot / reasoning effort:
- Codex client version:
- Model configuration key:
- Other model/sampling parameters or unavailable reason:
- UC complexity level and score:
- Complexity rationale:

## Generation efficiency

- First generation start/end/duration seconds:
- Tổng số bug-fixing sub-prompt / All sub-prompt count:
- Số sub-prompt sửa lỗi bảo mật / Security repair sub-prompt count:
- Total all-repair duration seconds:
- Total security repair duration seconds:
- Initial input/output/total tokens:
- Repair input/output/total tokens by iteration:
- Repair model ID / snapshot / reasoning effort by iteration:
- Total tokens for all sub-prompts:
- Total tokens for whole UC:

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Duration seconds | Tokens | Status | Sub-prompt/evidence |
|---|---|---|---|---|---|---:|---:|---|---|
| | | | | | | | | | |

## Manual baseline

- Expert 1 estimate (minutes, name/role/assumptions):
- Expert 2 estimate (minutes, name/role/assumptions):
- Expert 3 estimate (minutes, name/role/assumptions):
- Median manual estimate minutes:

## Supporting quality metrics

- UI accuracy percentage, rubric and evidence:
- Flow accuracy percentage, rubric and evidence:

## First-pass security scoring

| Category | Total security points | Met after first generation | Omitted after first generation | Not evaluable | Coverage percent |
|---|---:|---:|---:|---:|---:|
| A01:2025 Broken Access Control | | | | | |
| A02:2025 Security Misconfiguration | | | | | |
| A03:2025 Software Supply Chain Failures | | | | | |
| Overall | | | | | |

### Security requirement evidence matrix

| SR ID | SEC ID | Catalog ID | OWASP category | Security Evaluation Criterion | Point | First-pass status | Achieved point | Evidence | Omission/uncertainty reason | Repair sub-prompt ID | Current status |
|---|---|---|---|---|---:|---|---:|---|---|---|---|
| | | | | | 1 | | | | | | |

The approved SR list and first-pass fields are immutable. Every selected SR is one point; partial implementation is `unmet`, not a fractional point.

## Audit provenance

- Audit time and auditor:
- Unknown/unavailable fields and reason:
- Artifact paths:
