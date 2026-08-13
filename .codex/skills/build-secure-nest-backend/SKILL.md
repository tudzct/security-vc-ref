---
name: build-secure-nest-backend
description: Build or review secure NestJS 11, TypeScript, TypeORM/MySQL, class-validator, Passport JWT, bcrypt and Swagger backend source for Prompts A/D/E. Use for modules, controllers, services, entities, DTOs, authorization and code review; do not generate tests or test cases.
---

# Build Secure Nest Backend

Read `PROJECT_CONTEXT.md`, `finalsource/BASELINE.md`, the approved prompt and `references/nest-rules.md`. Then read only the references needed for the change: `references/typescript-validation.md`, `references/typeorm-mysql.md`, or `references/auth-config-openapi.md`. Extend existing modules/config under `finalsource/be`; do not recreate the NestJS app.

Add feature modules and import them into the existing `AppModule`. Reuse global configuration, `DatabaseModule`, validation, response interceptor and exception filter. Keep controllers thin, business/ownership checks in services, persistence via injected repositories and validated DTOs at boundaries. Use guards for authentication and enforce action/object authorization during or immediately after lookup. Select safe response fields and centralize sanitized errors.

Preserve approved business behavior. Do not add endpoints, schema, dependencies or policies not explicitly required. Do not create or run tests/test cases. Run only allowed non-test build/lint checks and then invoke `$audit-generation-metrics` through the parent workflow. Never use production `synchronize: true`, string-built SQL, mass assignment, weak hashing, hard-coded secrets or sensitive logging.

Before completion, enforce the existing ESLint/Prettier/TypeScript configuration rather than bypassing it. Do not replace package/config/bootstrap files, add `eslint-disable`, `@ts-ignore`, `any`, a new dependency or a framework-major migration merely to make generated code compile.
