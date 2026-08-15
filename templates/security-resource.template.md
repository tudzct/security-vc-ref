---
artifact_type: security-coding-resource
uc_id: <UC-ID>
security_point_selection_mode: researcher_selected | all_catalog
security_point_selection_artifact: docs/02-construction/implementation/<UC-ID>/security-point-selection.md
experiment_configuration_artifact: docs/05-experiments/configurations/<CONFIG-ID>.json
experiment_configuration_checksum: sha256:<checksum>
sr_tool_support_artifact: docs/02-construction/implementation/<UC-ID>/sr-tool-support.json
---

# <UC-ID> Security Coding Resource

## Assets, actors, trust boundaries and data classification

`[CONTEXT]`

## Security Requirements

Repeat the following block for every gate-selected requirement. In `all_catalog` mode this means all 14 active A01/A02 SEC; do not invent UC behavior for a non-triggering criterion.

### Security Requirement: [Tên Lỗ Hổng / Vulnerability or Control Name]

**Requirement ID:** `[SR-<UC>-NN]`

**OWASP category:** `[A01:2025 / A02:2025]`

**Catalog ID:** `[A01-AC-NN / A02-CF-NN]`

**SEC ID:** `[SEC-A01-NN / SEC-A02-NN]`

**Source mappings:**

- `[Standard/project, exact version and control/section ID]`
- `[Official URL]`

**Security point:** `1`

**Mapped TechnicalReport/use-case requirements:** `[AC / BR source IDs used only for traceability]`

**Affected layer:** `[CLIENT / BACKEND / DATABASE / CONFIGURATION / DEPENDENCY / MULTIPLE]`

**1. Context & Threat:**

- `[Mô tả ngắn gọn 1-2 câu về lỗ hổng và đe dọa trong use case.]`

**2. Mandatory Prevention Rules (LLM Directives):**

- **MUST DO:**
  - `[Hành động AI bắt buộc phải code để phòng chống]`
  - `[Hành động bắt buộc tiếp theo]`
- **MUST NOT DO:**
  - `[Hành vi code không an toàn AI tuyệt đối phải tránh]`

**3. Security Acceptance Criteria (For Evaluation):**

- [ ] `[Tiêu chí observable để audit code/build/runtime evidence]`
- [ ] `[Tiêu chí observable tiếp theo]`

## Frozen security scoring baseline

| Category | Selected SEC/SR IDs | Total points |
|---|---|---:|
| A01 | | |
| A02 | | |
| Overall | | |

Freeze this table before source generation. One selected SEC instantiated as an SR equals one point.

## Unselected catalog items and rationale

| SEC ID | Catalog ID | Exclusion basis / applicability note |
|---|---|---|

In `researcher_selected` mode, record every unselected active A01/A02 SEC as excluded by researcher selection. In `all_catalog` mode, this table must be empty.

## Residual risk and decisions

Do not generate tests or test cases from this resource.

## SR tool-support approval

Generate the Draft mapping artifact after freezing this resource. The coding prompt remains blocked until the researcher approves every selected SR as supported according to `docs/00-context/SR-TOOL-SUPPORT-GATE.md`.
