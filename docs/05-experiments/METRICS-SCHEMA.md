# Experiment metrics schema

Capture generation/repair telemetry independently of security-tool results. Freeze the final source hash when repair terminates. Semgrep/ZAP findings and coverage are stored separately under `docs/03-audit/security-tools/`.

New runs set `security_evaluation_protocol_version: 3`; earlier immutable reports remain readable historical evidence but are not mixed with protocol-v3 comparison groups.

Generation reports do not record tool locks. The separate evaluator policy binds one tool lock/checksum to all final outputs in its comparison group; a tool-version change creates a new evaluator-policy revision.

Do not create or report `business.*` metrics. TechnicalReport supplies the functional baseline for source generation. Prompt E SR counts describe the frozen intervention scope; they are not scanner-derived correctness outcomes.

| Vietnamese criterion | Canonical field | Calculation/source |
|---|---|---|
| Id | `run_id`, `uc_id` | assigned identifiers |
| Cấu hình thí nghiệm | `experiment_configuration.*` | Confirmed comparison-group manifest path, ID and checksum |
| Tên use case | `uc_name` | approved use case |
| Nhãn model thực nghiệm | `generation_model.requested_label` | researcher-selected label, e.g. `Sol Light`, `Luna`, `Terra` |
| Model ID yêu cầu | `generation_model.requested_model_id` | exact configured ID; `Sol Light` = `gpt-5.6-sol` + effort `low` |
| Model ID thực tế/snapshot | `generation_model.effective_model_id`, `effective_snapshot` | runtime/telemetry; do not infer |
| Reasoning effort/mode | `generation_model.requested_reasoning_effort`, `requested_reasoning_mode` | planned experimental configuration |
| Model audit | `audit_model.*` | record separately because evaluator model may affect judgments |
| Giao thức audit | `audit_protocol` | `fixed`, `matched` or `cross`; never mix protocols in one comparison group |
| Chế độ chọn điểm bảo mật | `security.selection_mode` | `researcher_selected` or `all_catalog`; never mix modes silently |
| Artifact chọn điểm | `security.selection_artifact` | persisted researcher decision and exact frozen SEC IDs |
| Lần lặp và thứ tự chạy | `replicate_index`, `run_order` | distinguish repeated runs and detect order effects |
| Phương pháp đo thời gian | `timing_method` | fixed value `system_timestamp_delta` |
| Mốc thời gian sinh code đầu | `timing_wall_clock.initial_*` | automatic timezone-qualified ISO-8601 and Unix epoch milliseconds |
| Thời gian sinh code đầu | `timing_seconds.initial` | `(initial_ended_epoch_ms - initial_started_epoch_ms) / 1000` |
| Tổng số bug-fixing sub-prompt | `all_sub_prompt_count` | all appended repair iterations |
| Số sub-prompt sửa bảo mật | `security_repair_sub_prompt_count` | repairs categorized `security` |
| Thời gian mọi sub-prompt | `timing_seconds.all_repairs` | sum of independently derived repair timestamp deltas |
| Thời gian sub-prompt bảo mật | `timing_seconds.security_repairs` | security repair duration sum |
| Manual estimate chuyên gia 1-3 | `manual_estimates_minutes[]` | independent expert input |
| Token lần sinh đầu | `tokens.initial_total` | model/tool telemetry |
| Token các sub-prompt | `tokens.all_repairs_total` | all repair telemetry sum |
| Token toàn UC | `tokens.whole_uc_total` | initial plus all repairs |
| Độ chính xác giao diện | `ui_accuracy_percent` | weighted UI rubric |
| Độ chính xác flow | `flow_accuracy_percent` | satisfied/evaluable checkpoints |
| Độ phức tạp UC | `complexity.score`, `level` | seven-component rubric |
| Frozen final source | `security.source_revision` | hash recorded when generation audit/repair becomes terminal |

Freeze selected Prompt E SR IDs before generation, without linking them to evaluator rules. Finalize generation metrics when repair terminates. Independent evaluator findings use `SECURITY-TOOL-EVALUATION.md` and are not embedded into this report. Token/time values must not be guessed.

Each `$bug-fixing-sub-prompt` invocation appends exactly one `repairs[]` record using `.codex/skills/bug-fixing-sub-prompt/references/repair-contract.md`. Repair telemetry remains separate from independent evaluator results. SAST/DAST never triggers another repair in the same run.

## Required Markdown report completeness

Every run must persist both the machine-readable JSON record and a complete researcher-readable Markdown report. The Markdown report MUST instantiate every section and field in `templates/experiment-run.template.md`; it must not be replaced by a short summary or rely on readers to reconstruct omitted information from JSON.

- Populate identification, model provenance, timing/token metrics, repair table, manual baseline, UI/flow evidence, frozen Prompt E scope, final source hash, limitations, audit provenance, artifact paths and evaluator boundary.
- When a value is unavailable, retain the field and write `Unavailable`/`null` plus the reason; never omit the field.
- JSON remains the canonical machine-readable value source. Markdown must agree with validated JSON and may add readable rationale without changing calculations.
- Finalization is incomplete if JSON validation fails or Markdown omits a template section/field.

## Model configuration protocol

Treat the model configuration as an experimental independent variable. Record the requested configuration before generation and the effective configuration from runtime telemetry after generation.

Enforce `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md` and `docs/00-context/MODEL-SELECTION-GATE.md` before every initial source mutation. Requested model fields must come from a Confirmed configuration and matching `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/model-selection.md`; they must never be `null`, `unknown`, `not-requested` or inferred. Only unavailable effective model/snapshot/effort and token telemetry may be `null` with a reason.

| Research label | Requested model ID | Reasoning effort |
|---|---|---|
| Sol Light | `gpt-5.6-sol` | `low` |
| Luna Medium | `gpt-5.6-luna` | `medium` |
| Terra Medium | `gpt-5.6-terra` | `medium` |

Do not store only a friendly label. A model run identity consists of at least model ID + reasoning effort + reasoning mode + snapshot when exposed. Keep generation and audit model configurations separate. Every repair entry must also record the model configuration that executed it.

Audit protocols:

- `fixed` (recommended for the primary comparison): all generated outputs are evaluated by the same auditor model/configuration and the same human rubric, isolating the generation-model effect.
- `matched`: each output is audited by the same model/configuration that generated it; this measures the full model-specific workflow but confounds generator and evaluator effects.
- `cross`: one generation is audited by multiple model configurations; create a separate audit record for every generator × auditor pair.

For a fair comparison, reuse the same approved UC, frozen AC/BR/SR lists, Prompt A-F revision, Figma/Sheet snapshot and clean source baseline. Start each model variant from the same baseline rather than from code generated by a previous variant. Assign a new `run_id` for every model × UC × replicate combination; never overwrite another model's report. `run_order` values are unique across the comparison group and represent execution order, not presentation sorting.
