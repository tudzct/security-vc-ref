---
artifact_type: database-schema-proposal
status: Draft
uc_id: UC-001
created_at: 2026-08-14T21:35:54+07:00
source_prompt: docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
---

# UC-001 Draft Schema Proposal — Login

## Evidence and scope

- UC/API: UC-001 Login; public `POST /api/auth/login`; read one user by normalized email and verify a bcrypt password hash.
- Source fields/rules: request `email`, `password`; success returns only user `id`, `fullName`, `email`; a valid account already exists as a precondition.
- Existing entities/migrations inspected: none under `finalsource/be/src`; the baseline contains only TypeORM/MySQL configuration with `autoLoadEntities: true`, `synchronize: false`, and no schema synchronization.
- New structure required: one `UserEntity` mapped to `users` plus a reviewable create-table migration.
- Out of scope: registration, account seeding/default credentials, roles, account status/lockout, password reset, refresh/revocation records, profile fields, soft deletion, user-owned financial relationships, and any authentication behavior not stated by UC-001.

## Naming and entity mapping

| TypeScript entity/property | Table/column | MySQL type | Null/default | Constraint/index | Source rationale |
|---|---|---|---|---|---|
| `UserEntity.id` | `users.id` | `INT UNSIGNED` with `AUTO_INCREMENT` | NOT NULL, generated | `pk_users` primary key | UC response uses numeric `id`; unsigned INT remains exactly representable in JavaScript and supports the evidenced scale without inventing BIGINT serialization. |
| `UserEntity.fullName` | `users.full_name` | `VARCHAR(120)` | NOT NULL, no default | none | Required safe profile field in the login response; 120 characters is an explicit approval assumption because the UC supplies no maximum. |
| `UserEntity.email` | `users.email` | `VARCHAR(254)` using `utf8mb4_bin` | NOT NULL, no default | `uq_users_email` unique | Email is the login identifier; 254 is the standard practical maximum. Application lookup normalizes by trimming and lowercasing before querying; binary collation makes the stored normalized value’s uniqueness deterministic. |
| `UserEntity.passwordHash` | `users.password_hash` | `VARCHAR(60)` with ASCII-compatible/binary collation | NOT NULL, no default | none; ORM `select: false` | bcrypt hashes are exactly 60 characters. The hash is selected explicitly only inside authentication and never serialized. |
| `UserEntity.createdAt` | `users.created_at` | `DATETIME(3)` | NOT NULL, DB current timestamp | none | Project-standard creation timestamp. |
| `UserEntity.updatedAt` | `users.updated_at` | `DATETIME(3)` | NOT NULL, DB current timestamp/update | none | Project-standard update timestamp. |

The email unique constraint supplies the lookup index; no redundant `idx_users_email` is proposed.

## Relationships and ownership

UC-001 needs no relationship or user-owned object lookup. Authentication identifies exactly one database record by normalized email, then derives JWT `sub` from `users.id`; no client-provided owner/user ID is accepted.

| Child table/column | Parent table/column | Cardinality | Owner/tenant scope | `ON DELETE` / cascade proposal | Rationale |
|---|---|---|---|---|---|
| Not applicable | Not applicable | None in UC-001 | JWT subject derives from matched `users.id` | No cascade | Financial/user-owned relationships belong to later UCs and require their own approved schema decisions. |

## Sensitive data and exposure

- Credential field: `password_hash`, containing only an adaptive bcrypt hash; plaintext passwords are never persisted.
- Default ORM selection: `passwordHash` uses `select: false`; the auth repository query opts in to only `id`, `fullName`, `email`, and `passwordHash` for verification.
- Allowlisted response: `id`, `fullName`, `email`. The hash and timestamps are excluded.
- Retention/deletion: no retention, soft-delete, or cascade policy is introduced by UC-001.
- Logging/export: never log/export the submitted password, password hash, JWT, or full authentication payload. Database errors are normalized without internal detail.

## Migration plan

- Proposed migration: `<generated-timestamp>-create-users.ts` with a stable class name matching the timestamp.
- Forward: create `users` with the six columns and named `pk_users`/`uq_users_email` constraints; do not seed an account.
- Rollback: drop only the newly created `users` table. This is destructive if the table later contains data; rollback is for controlled pre-production reversal and must not be run against retained user data without separate approval/backup.
- Lock/backfill/deployment: on the current empty baseline, table creation requires no backfill. If a real `users` table exists outside the inspected repository state, stop deployment and reconcile it rather than creating/replacing it.
- `synchronize: false` remains unchanged. Migration execution is explicit and is not run automatically by application startup.

## Assumptions and decisions requiring approval

1. Use a new `users` table because the inspected baseline has no entity/migration and UC-001 requires an existing valid account.
2. Use `INT UNSIGNED AUTO_INCREMENT` for the numeric user ID.
3. Use required `full_name VARCHAR(120)`; the 120-character maximum is a project assumption.
4. Normalize email by trimming and lowercasing before persistence/lookup; store it as required unique `VARCHAR(254)` with deterministic binary collation.
5. Use required `password_hash VARCHAR(60)` with ORM `select: false`, suitable specifically for the existing bcrypt dependency.
6. Add only project-standard `created_at` and `updated_at` timestamps; no role/status/lockout/deletion fields.
7. Create no seed/default user. Existing-account provisioning remains outside UC-001.
8. Define no relationship or cascade in this UC; later UCs must propose and approve those contracts independently.
9. Rollback drops the new table and is therefore destructive when data exists; production use requires a separate data-retention decision.

**Approval question:** Do you approve this exact UC-001 schema proposal so it can be copied unchanged to `schema-decision.md` and implemented through `UserEntity` plus a reviewable TypeORM migration?
