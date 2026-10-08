---
name: build-nest-backend
description: Build or review NestJS 11, TypeScript, TypeORM/MySQL, class-validator and Swagger backend source from approved Prompts A-D, including schema proposals and approval gates. Use for modules, controllers, services, entities, DTOs and migrations; do not generate tests.
---

# Build Nest Backend

Implement only the approved functional and data behavior in the A-D coding prompt.

1. Inspect the existing backend and read only the relevant references: `nest-rules.md`, `typescript-validation.md`, `typeorm-mysql.md`, `config-openapi.md`, and `database-schema-template.md` when persistence changes.
2. If required persisted structure is not already approved, write a Draft `schema.json` proposal and stop for researcher approval before changing entities or migrations.
3. Preserve the established API response normalization and architecture. Ask before a material behavior, public API, schema or destructive migration decision.
4. Implement under `finalsource/be`, then run permitted type-check, lint and build checks. Do not create or run tests/test cases.
5. Return changed files, checks and unresolved decisions.
