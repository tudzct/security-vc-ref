# PROJECT_CONTEXT

## Canonical terminology and roles

Use the following vocabulary consistently across documentation, skills, templates, artifacts and reports:

- **Research product / Sản phẩm nghiên cứu:** this repository and its reproducible workflow, source-generation environment, security controls, evaluation tooling and evidence artifacts. Use this term consistently instead of framing the repository through an education context.
- **Researcher / Nhà nghiên cứu:** the human operator who supplies research inputs, selects experimental configurations, analyzes evidence and grants approvals. The researcher is the sole authority for approval gates and accepted residual risk.
- **Codex/AI:** the computational agent that proposes mappings, generates artifacts/source and collects evidence. Codex/AI does not approve its own proposal or substitute for researcher judgment.
- **Application user / Người dùng ứng dụng:** the domain actor represented inside a use case or generated application. This role is distinct from the researcher and must not be used to describe experiment operation or approval.
- **Reviewer / Người phản biện:** an independent reader or evaluator of the research product, protocol and evidence. Reviewers are not assigned operational approval authority unless the protocol explicitly identifies them as researchers.

Avoid education-context role labels. Use **research environment** for the machine/runtime in which experiments are conducted and **researcher-facing** for commands or instructions operated by a human researcher.

## Researcher entry points

For a fresh clone, use one authoritative reading path:

1. `README.md` is the researcher-facing landing page and command index.
2. `CODEX_SETUP_GUIDE.md` performs environment/setup review without source generation.
3. `ARCHITECTURE.md` explains generation components, gates and data flow.
4. `docs/00-context/workflow/FILE-DRIVEN-WORKFLOW.md` governs per-UC operation.
5. `docs/00-context/workflow/ARTIFACT-RETENTION-AND-CONTEXT.md` identifies canonical JSON versus disposable Markdown views.
6. `docs/00-context/security/SECURITY-TOOL-EVALUATION.md` governs post-repair evaluation.

Do not require a new researcher to read every skill or historical artifact. Route each operation to the smallest canonical file set.

## Research objective

This branch is the RQ3 ablation workbench for the 100ms Video Conferencing and Live Streaming baseline. A read-only 100ms Video Conferencing and Live Streaming use case becomes an A-D-only coding prompt. Security scope is still selected and frozen as an independent security resource, but that resource is forcibly excluded from source generation and every repair. Generated code may receive at most 10 automatic AI-authored technical/UI/flow repairs. Only after that loop closes is final source assessed against each frozen SR as `met`, `unmet`, or `not_evaluable`; those results are metrics and can never trigger repair. Model configuration remains an independent variable, and every run records model ID/snapshot/reasoning, replicate, run order, timing, token, UI, flow and complexity metadata.

The 18 immutable 100ms Video Conferencing and Live Streaming use cases under `docs/01-inception/use-cases/` are copied byte-for-byte from `resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/` (with their linked `shared-domain-model.md`) at source commit `06dc4fdd23f442bc42d833650ebce3e6cf3b834f`. They define the active UC-01 through UC-18 boundary. Functional use cases, UML/business rules, the shared domain model and the companion API contracts under `resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/api/` together supply Prompts A-D; this package does not contain prewritten A-D blocks inside every UC. Preserve the input structure and derive downstream prompts without editing the inputs. `schema.dbml` and `persistence.sql` in the package are inputs, not an approved migration. The coding prompt contains no additional security or business-compliance component. The A01–A10 security resource, projected from the CWE/MITRE catalog (50 CWEs from the OWASP Top 10:2025 official mapped lists with verbatim MITRE Potential Mitigations), is an independent post-generation measurement denominator only. Do not generate business-correctness metrics; AC/BR IDs may remain only as source traceability anchors.

## Simplified AI-DLC

The research uses four components: (1) use-case input, (2) A-D coding-prompt generation plus an isolated security denominator, (3) source generation with bounded technical/UI/flow repair, and (4) independent post-generation security measurement. Details are in `docs/00-context/workflow/AI-DLC-ADAPTATION.md`.

The two researcher-facing commands are file-based: `$gen-coding-prompt <use-case.md>` freezes a separate security resource and produces a persistent A-D coding prompt; `$gen-source-code <coding-prompt.md>` implements it, performs bounded non-security repair, then runs isolated security measurement. Neither command relies on pasted prompt content or prior chat history.

Enterprise role separation, PRD/TAR bundles, extensive guard gates, a standalone Operations phase and test-case generation are outside this study.

## System baseline

- Runtime/deployment: Docker Compose v2 is mandatory for FE/BE/MySQL execution and runtime gates. Native host Node.js/MySQL execution is unsupported; an unavailable Docker daemon is a blocker. Independent ZAP evaluation is researcher-operated in ZAP Desktop against this Compose runtime; scanner containers are not part of the active architecture.
- Frontend: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, Context/Zustand, Recharts.
- Backend: NestJS 11, TypeScript, TypeORM 0.3, MySQL, class-validator/class-transformer, Passport JWT, bcrypt, Swagger.
- Architecture: component/page/service separation on FE; feature modules with controller/service/entity/DTO on BE.
- API prefix: `/api`; success envelope `{ success, message, data }`; errors are centrally normalized as `{ success: false, statusCode, message, timestamp, path }` without internal details. For every immutable UC, preserve its HTTP status, business payload fields and safe message while automatically adapting raw response examples to these envelopes in downstream prompts/source. This approved normalization is project-wide and does not require repeated user confirmation; only a conflict in status, fields or message semantics requires a decision.
- Domain: live-stream and video-conference sessions, participants, stage requests, chat, reactions, content sharing, media/view preferences and recording controls. Exact behavior, roles and integration boundaries come from the immutable UCs and companion contracts. Backend authorization is authoritative.
- Figma: each UC has its own frozen dataset version; always pass `--dataset-version` to the resolver and record that version in the experiment configuration:
  - UC-01: `resource/figma-design-dataset/2026-10-27-100ms-uc01-001`
  - UC-02: `resource/figma-design-dataset/2026-10-27-100ms-uc02-001`
  - UC-03: `resource/figma-design-dataset/2026-10-28-100ms-uc03-001`
  - UC-04: `resource/figma-design-dataset/2026-10-28-100ms-uc04-001`
  - UC-05: `resource/figma-design-dataset/2026-10-28-100ms-uc05-001`
  - UC-06: `resource/figma-design-dataset/2026-10-28-100ms-uc06-001`
  - UC-07: `resource/figma-design-dataset/2026-10-29-100ms-uc07-001`
  - UC-08: `resource/figma-design-dataset/2026-10-29-100ms-uc08-001`
  - UC-09: `resource/figma-design-dataset/2026-10-29-100ms-uc09-001`
  - UC-10: `resource/figma-design-dataset/2026-10-29-100ms-uc10-001`
  - UC-11: `resource/figma-design-dataset/2026-10-29-100ms-uc11-001`
  - UC-12: `resource/figma-design-dataset/2026-10-30-100ms-uc12-001`
  - UC-13: `resource/figma-design-dataset/2026-10-30-100ms-uc13-001`
  - UC-14: `resource/figma-design-dataset/2026-10-30-100ms-uc14-001`
  - UC-15: `resource/figma-design-dataset/2026-10-30-100ms-uc15-001`
  - UC-16: `resource/figma-design-dataset/2026-10-30-100ms-uc16-001`
  - UC-17: `resource/figma-design-dataset/2026-10-31-100ms-uc17-001`
  - UC-18: `resource/figma-design-dataset/2026-10-31-100ms-uc18-001`

Technical coding conventions and framework rules are routed by `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`. `$gen-source-code` automatically invokes the React and/or NestJS stack skill for affected source.

Generic database naming, type, proposal and approval rules are defined in `docs/00-context/engineering/DATABASE-SCHEMA.md`; it contains no concrete UC schema. For new runs, store the Draft and its later approval in one `docs/02-construction/implementation/<UC-ID>/schema.json`; historical proposal/decision Markdown pairs remain read-only evidence. The backend skill must proactively derive a self-contained proposal from the UC, project context, database policy, target source and documented assumptions; no sample/reference source is provided in this repository and none may be used. Wait for explicit approval before entity/migration edits; reuse another UC's concrete decision only when the current prompt explicitly references it and the semantics remain compatible.

## Input and provenance invariants

Security invariants for the generated application were moved to `docs/00-context/security/SECURITY-INVARIANTS-AUDIT-ONLY.md` (RQ3: audit/researcher reference only; coding-prompt composition, source generation and repair must not read it).

- Figma and Google Sheets are connected external inputs. Access them only through installed plugins, record source provenance, and never store connector credentials in the repository.
- Immutable UCs define behavior; checksum-valid frozen Figma datasets define the complete visual implementation target. Never edit either input or invent a business rule. Figma-backed UI generation is autonomous and has no researcher UI-mapping approval gate: AI must reconstruct every visible component/group, attach UC-defined behavior where applicable, and keep Figma-only controls visual-only without inventing navigation or APIs. When a UC-required control/state is absent from the captured frame, AI may place the smallest required control by reusing the same frame's hierarchy and design tokens, and must record that visual inference downstream. Stop only for an incomplete/invalid dataset or a material behavioral, authorization, API or schema conflict.
- Do not create a detailed UI mapping by default. Create one only for an inference, mismatch, omission dispute or reviewer request; it is not an approval artifact or source-generation gate. Silent omission is prohibited. The React skill owns full dataset reconstruction, runtime screenshot comparison, 100% visible-node coverage and a perceptual-similarity target of `>= 0.90` in a deterministic environment.

## Repository map

```text
.codex/skills/                 reusable AI workflows
docs/00-context/               architecture and research context
docs/01-inception/use-cases/   normalized use cases
docs/02-construction/security-resources/  threat/control/acceptance mappings
docs/02-construction/coding-prompts/      Prompts A-D
docs/02-construction/implementation/      plans, state and logs
  <UC-ID>/security-scope-activation.json   compact security gate receipt
  <UC-ID>/runs/<RUN-ID>/run-activation.json compact run gate receipt
docs/03-audit/                 review/build/runtime evidence, no test cases
docs/05-experiments/           research run manifests
  configurations/              unified comparison-group configurations
templates/                     repeatable artifacts grouped by workflow domain
  inception/                   immutable use-case authoring shape
  construction/                prompts, schema, security resources and repair/UI records
  research/                    configurations, activation receipts and run/audit shapes
  operations/                  Docker environment and incident records
security-tools/zap-desktop/    local ZAP session/report workspace and sanitized per-run evidence
finalsource/                   generated application source root
  fe/                          React/Vite root
  be/                          NestJS root
```

The directory names `01-inception` and `02-construction` are stable artifact locations inherited from the reference architecture. Researchers do not need to treat them as additional workflow phases.

## Definition of done

A generation run with affected FE/BE is done only when stable A-D traceability exists, initial metrics and at most 10 repairs are recorded, non-test build/lint checks pass, Docker images are rebuilt from current source, containers and healthchecks pass, UI/API are reachable, bounded runtime smoke evidence covers the immutable UC flow, and every frozen SR has one independent final-source assessment. Missing evidence leaves the run non-terminal. Security assessment occurs only after repair closes and cannot change source. Freeze the final hash and canonical JSON after completion; Markdown is on demand. Do not create or run functional test cases.
