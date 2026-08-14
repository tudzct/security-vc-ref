# PROJECT_CONTEXT

## Research objective

This is an experimental secure vibe-coding workbench. It extends the two-phase use-case-to-code method in `TrucDTT_21020414-4889_baoveee` and VC-AWG with security knowledge during generation. A read-only TechnicalReport-derived use case becomes Prompts A-D, a security resource becomes Prompt E, and generated code enters an evidence-driven correction loop. The security experiment is limited to OWASP Top 10:2025 A01 Broken Access Control, A02 Security Misconfiguration and A03 Software Supply Chain Failures. The fixed catalog has 21 Security Evaluation Criteria (7 per category). Before generation, the researcher selects either an explicit SEC list (`researcher_selected`) or the full 21-SEC catalog (`all_catalog`); the resulting SR list is frozen and each selected SR is worth one point. Selection mode is experiment metadata and different modes must not be silently mixed. Model configuration is an independent variable: every run records generation, audit and repair model ID/snapshot/reasoning settings plus replicate and run order. The study measures first-pass security coverage, omissions, repair prompts, time, tokens, functional/UI fidelity, and human/tool review results.

`resource/TechnicalReport.pdf` is the functional baseline for Prompts A-D. The only added experimental prompt component is Prompt E `SECURITY_REQUIREMENT`. Do not generate a separate Business Requirements/Business Rules Compliance prompt or business-correctness metrics. AC/BR IDs may remain only as source traceability anchors; the counted correctness outcomes are security `met`, `unmet` and `not_evaluable`.

## Simplified AI-DLC

The research uses only four components: (1) use-case input, (2) security coding prompt generation, (3) source-code generation, and (4) audit plus targeted repair sub-prompts. Details are in `docs/00-context/AI-DLC-ADAPTATION.md`.

The two student-facing commands are file-based: `$gen-coding-prompt <use-case.md>` produces a security resource and persistent security-coding-prompt; `$gen-source-code <security-coding-prompt.md>` implements and audits it. Neither command relies on manually pasted prompt content or prior chat history.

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
docs/03-audit/                 review/build/runtime evidence, no test cases
docs/05-experiments/           research run manifests
templates/                     repeatable artifact templates
finalsource/                   generated application source root
  fe/                          React/Vite root
  be/                          NestJS root
```

The directory names `01-inception` and `02-construction` are stable artifact locations inherited from the reference architecture. Students do not need to treat them as additional workflow phases.

## Definition of done

A use case is done only when requirements have stable IDs; every security requirement maps to a threat, control, code location and acceptance evidence; Prompts A-F exist; permitted build/runtime checks pass or limitations are explicit; high/critical findings are fixed or consciously accepted by a human; and the audit records all research metrics. Do not create or run tests/test cases.
