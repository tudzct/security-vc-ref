# PROJECT_CONTEXT

## Canonical terminology and roles

Use the following vocabulary consistently across documentation, skills, templates, artifacts and reports:

- **Research product / Sản phẩm nghiên cứu:** this repository and its reproducible workflow, source-generation environment, security controls, evaluation tooling and evidence artifacts. Use this term consistently instead of framing the repository through an education context.
- **Researcher / Nhà nghiên cứu:** the human operator who supplies research inputs, selects experimental configurations, analyzes evidence and grants approvals. The researcher is the sole authority for approval gates and accepted residual risk.
- **Codex/AI:** the computational agent that proposes mappings, generates artifacts/source and collects evidence. Codex/AI does not approve its own proposal or substitute for researcher judgment.
- **Application user / Người dùng ứng dụng:** the domain actor represented inside a use case or generated application. This role is distinct from the researcher and must not be used to describe experiment operation or approval.
- **Reviewer / Người phản biện:** an independent reader or evaluator of the research product, protocol and evidence. Reviewers are not assigned operational approval authority unless the protocol explicitly identifies them as researchers.

Avoid education-context role labels. Use **research environment** for the machine/runtime in which experiments are conducted and **researcher-facing** for commands or instructions operated by a human researcher.

## Research objective

This is an experimental secure vibe-coding workbench. It extends the two-phase use-case-to-code method in `TrucDTT_21020414-4889_baoveee` and VC-AWG with security knowledge during generation. A read-only TechnicalReport-derived use case becomes Prompts A-D, a security resource becomes Prompt E, and generated code enters an evidence-driven correction loop. Before prompt generation, the selected SR list is frozen and the researcher must approve tool support for every SR. Model configuration is an independent variable. A unified experiment configuration captures researcher identity, frozen UC security scopes, audit design, and all run assignments once. Two logical gates activate it: security scope before Prompt E, then one run/model assignment before source mutation. Every run records generation and repair model ID/snapshot/reasoning settings plus replicate and run order. Security is scored once on final repaired source using approved Semgrep/ZAP evidence; no competing first-pass security score is exported.

`resource/TechnicalReport.pdf` is the functional baseline for Prompts A-D. The only added experimental prompt component is Prompt E `SECURITY_REQUIREMENT`. Do not generate a separate Business Requirements/Business Rules Compliance prompt or business-correctness metrics. AC/BR IDs may remain only as source traceability anchors; the counted correctness outcomes are security `met`, `unmet` and `not_evaluable`.

## Simplified AI-DLC

The research uses only four components: (1) use-case input, (2) security coding prompt generation, (3) source-code generation, and (4) audit plus targeted repair sub-prompts. Details are in `docs/00-context/AI-DLC-ADAPTATION.md`.

The two researcher-facing commands are file-based: `$gen-coding-prompt <use-case.md>` produces a security resource and persistent security-coding-prompt; `$gen-source-code <security-coding-prompt.md>` implements and audits it. Neither command relies on manually pasted prompt content or prior chat history.

### Why SR tool-support approval exists

The selected SR list becomes the frozen denominator and Prompt E evaluation contract. Before Prompt E is generated, Codex/AI proposes concrete Semgrep/ZAP mappings and creates or collects sanitized rule-validation evidence. The researcher analyzes that proposal and is the sole approver; AI and tools cannot approve themselves.

This gate prevents post-hoc metric selection: a rule/check may not be chosen or reinterpreted after generated source or findings are known merely because it favors a run. It also distinguishes technical execution from measurement validity. A rule loading, executing, detecting one controlled vulnerable condition and ignoring one controlled safe condition is necessary evidence, but the researcher must still decide whether it covers the complete SR and whether SAST-only or DAST/runtime evidence is required. Approved mappings, tool images, policy checksums and the central version lock are frozen before source generation so comparison-group runs use the same measurement basis.

Every UC therefore carries both `sr-tool-support.json` (machine-readable gate authority) and `sr-tool-support-approval.md` (human-readable analysis/sign-off). They must agree exactly before Prompts A-F can be generated.

For batch experiments, `$docker-deployment initialize security-tools` may preload the locked Semgrep/ZAP images once before timed UC runs. Preloading is environment preparation: verify exact RepoDigests from the central lock, retain images in Docker cache, exclude pull time from generation/repair metrics, and never prune/update images inside the comparison group. Containers remain disposable per scan; cached images are not deleted by `docker run --rm` or ordinary `docker compose down`.

Enterprise role separation, PRD/TAR bundles, extensive guard gates, a standalone Operations phase and test-case generation are outside this study.

## System baseline

- Frontend: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, Context/Zustand, Recharts.
- Backend: NestJS 11, TypeScript, TypeORM 0.3, MySQL, class-validator/class-transformer, Passport JWT, bcrypt, Swagger.
- Architecture: component/page/service separation on FE; feature modules with controller/service/entity/DTO on BE.
- API prefix: `/api`; success envelope `{ success, message, data }`; errors are centrally normalized as `{ success: false, statusCode, message, timestamp, path }` without internal details. For every immutable UC, preserve its HTTP status, business payload fields and safe message while automatically adapting raw response examples to these envelopes in downstream prompts/source. This approved normalization is project-wide and does not require repeated user confirmation; only a conflict in status, fields or message semantics requires a decision.
- Domain: users own accounts, bills and goals; accounts own transactions; categories classify transactions and goals.

Technical coding conventions and framework rules are routed by `docs/00-context/TECHNICAL-STACK-RULES.md`. `$gen-source-code` automatically invokes the React and/or NestJS stack skill for affected source.

Generic database naming, type, proposal and approval rules are defined in `docs/00-context/DATABASE-SCHEMA.md`; it contains no concrete UC schema. Store each Draft at `docs/02-construction/implementation/<UC-ID>/schema-proposal.md` and each approved table/entity contract at `docs/02-construction/implementation/<UC-ID>/schema-decision.md`. The backend skill must proactively derive a self-contained proposal from the UC, project context, database policy, target source and documented assumptions; sample/reference source is optional and never required. Wait for explicit approval before entity/migration edits; reuse another UC's concrete decision only when the current prompt explicitly references it and the semantics remain compatible.

## Trust boundaries and invariants

- Browser input and client state are untrusted.
- Authenticate protected APIs and enforce object ownership on every object lookup/mutation; never trust a client-provided user ID.
- Select response fields explicitly. Never return password hashes or full account numbers.
- Validate/transform DTOs globally with an allowlist and rejection of unknown fields.
- Use parameterized TypeORM operations; constrain sorting/filter fields and pagination.
- Store passwords only as adaptive hashes. JWT/config secrets come from validated environment variables; tokens never enter logs.
- Use least-privilege CORS, production-safe config, dependency pinning and reviewed lockfile changes.
- Render untrusted browser content as text; raw HTML requires sanitization and justification.
- Define transactions and concurrency behavior for financial mutations.
- Figma and Google Sheets are connected external inputs. Access them only through installed plugins, record source provenance, and never store connector credentials in the repository.

## Repository map

```text
.codex/skills/                 reusable AI workflows
docs/00-context/               architecture and research context
docs/01-inception/use-cases/   normalized use cases
docs/02-construction/security-resources/  threat/control/acceptance mappings
docs/02-construction/coding-prompts/      Prompts A-F
docs/02-construction/implementation/      plans, state and logs
  <UC-ID>/security-point-selection.md     researcher SEC-scope decision
  <UC-ID>/runs/<RUN-ID>/model-selection.md run-specific model projection
  <UC-ID>/sr-tool-support.json            machine-readable mapping gate
  <UC-ID>/sr-tool-support-approval.md     human analysis and sign-off
docs/03-audit/                 review/build/runtime evidence, no test cases
docs/05-experiments/           research run manifests
  configurations/              unified comparison-group configurations
templates/                     repeatable artifact templates
  experiment-configuration.template.json
  model-selection.template.md
  security-point-selection.template.md
  sr-tool-support-approval.template.md
security-tools/                pinned Semgrep/ZAP policy and validation evidence
finalsource/                   generated application source root
  fe/                          React/Vite root
  be/                          NestJS root
```

The directory names `01-inception` and `02-construction` are stable artifact locations inherited from the reference architecture. Researchers do not need to treat them as additional workflow phases.

## Definition of done

A use case is done only when requirements have stable IDs; every security requirement has a researcher-approved tool mapping; Prompts A-F exist; the repair loop is terminal; permitted build/runtime checks pass or limitations are explicit; post-repair Semgrep/ZAP evidence is normalized; high/critical findings are consciously reviewed by a human; and the audit records all research metrics. Do not create or run functional test cases.
