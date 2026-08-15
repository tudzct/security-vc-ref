---
artifact_type: database-schema-proposal
status: Draft
uc_id: UC-001
source_use_case: docs/01-inception/use-cases/uc-01-login.md
source_prompt: docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
created_at: 2026-08-15T17:15:00+0700
---

# UC-001 Database Schema Proposal — Login

## Evidence and scope

- **UC/API:** UC-001 Login; public `POST /api/auth/login` reads one account by email, verifies a bcrypt password hash, and returns `id`, `fullName`, `email` plus a JWT.
- **Source fields/rules:** request `email`, `password`; response user `id`, `fullName`, `email`; valid account is a precondition; incorrect email and password share one safe 401 response.
- **Existing structures inspected:** no TypeORM entities or migrations exist under `finalsource/be/src`; `DatabaseModule` enables `autoLoadEntities`, keeps `synchronize: false`, and targets MySQL 8.4.
- **New structure required:** one `users` table and `UserEntity` sufficient to represent the authentication identity required by UC-001.
- **In scope:** identity/profile columns needed for lookup, password verification, safe response, and auditable timestamps; one forward/rollback TypeORM migration.
- **Out of scope:** registration, password reset, email verification, roles/permissions, refresh/revocation records, account locking, bank accounts, transactions, seed/default users, and destructive alteration of existing data.

## Naming and entity mapping

| TypeScript entity/property | Table/column | MySQL type | Null/default | Constraint/index | Source rationale |
|---|---|---|---|---|---|
| `UserEntity.id` | `users.id` | `INT UNSIGNED` | not null; auto-increment | `pk_users` | UC response exposes a numeric ID; unsigned 32-bit capacity is sufficient for this research product and safely serializes to JavaScript number. |
| `UserEntity.email` | `users.email` | `VARCHAR(254)` | not null; no default | `uq_users_email` | Login lookup key; 254 is the conventional maximum email-address length. Application trims and lowercases before lookup/persistence; the table/database uses the existing case-insensitive `utf8mb4` collation so uniqueness is case-insensitive. |
| `UserEntity.fullName` | `users.full_name` | `VARCHAR(255)` | not null; no default | none | Required response field; 255 is an explicit approved assumption because the UC supplies no length. |
| `UserEntity.passwordHash` | `users.password_hash` | `VARCHAR(60)` | not null; no default | none; TypeORM `select: false` | bcrypt modular crypt output is exactly 60 characters; sensitive field must be opted into only for credential verification. |
| `UserEntity.createdAt` | `users.created_at` | `DATETIME(3)` | not null; DB default current timestamp(3) | none | Standard audit timestamp required by the generic schema policy. |
| `UserEntity.updatedAt` | `users.updated_at` | `DATETIME(3)` | not null; DB default/update current timestamp(3) | none | Standard modification timestamp required by the generic schema policy. |

Table details:

- Explicit table name: `users`.
- Storage engine: InnoDB.
- Character set/collation: inherit the configured MySQL database `utf8mb4` case-insensitive collation; migration must name the chosen existing database collation rather than silently switching semantics.
- `uq_users_email` supplies the lookup index; do not add a duplicate `idx_users_email`.
- DTO-to-entity mapping is explicit; raw request objects are never spread into the entity.

## Relationships and ownership

| Child table/column | Parent table/column | Cardinality | Owner/tenant scope | `ON DELETE` / cascade proposal | Rationale |
|---|---|---|---|---|---|
| Not applicable for UC-001 | Not applicable | none | The submitted email identifies the candidate account only for credential verification; no client-supplied user ID or tenant ID authorizes access. | No relationship or cascade is introduced. | UC-001 needs only the authentication identity record. |

After successful bcrypt comparison, the service returns only fields from that same `UserEntity`. Future user-owned resources must reference a separately approved schema decision and scope lookups to the verified JWT subject.

## Sensitive data and exposure

- `password_hash` stores only bcrypt output; plaintext passwords are never persisted.
- `passwordHash` uses TypeORM `select: false`; the login repository query explicitly opts into it for one credential comparison.
- Allowlisted API fields are only `id`, `fullName`, and `email`. The entity itself is not returned directly.
- Password retention/deletion follows the account lifecycle, which is outside UC-001; no new retention policy is invented here.
- Submitted passwords, password hashes, JWT secret and issued JWTs must not enter logs, Swagger examples, errors, prompts, fixtures, or reports.

## Migration plan

- **Migration name:** `<timestamp>-CreateUsersTable.ts` with a stable TypeORM class name containing the same timestamp.
- **Forward:** create `users` with the exact columns above, `pk_users`, and `uq_users_email`; no seed/default account and no data backfill.
- **Rollback:** drop `users` only. This is destructive if accounts have subsequently been created; rollback requires a separate explicit researcher decision whenever the table contains data.
- **Lock/backfill/deployment:** initial empty-table creation requires no backfill. The DDL may briefly take a metadata lock; apply before dependent application traffic. If a pre-existing unmanaged `users` table is discovered, stop rather than overwrite or coerce it.
- **Invariant:** TypeORM `synchronize: false` remains unchanged.

## Assumptions and decisions requiring approval

1. Approve one new `users` table owned by the authentication capability.
2. Approve `INT UNSIGNED AUTO_INCREMENT` for `id`; alternative `BIGINT` would require string-safe API serialization and changes the public payload type.
3. Approve normalized lowercase email, `VARCHAR(254)`, case-insensitive uniqueness through `uq_users_email`, and the existing database `utf8mb4` case-insensitive collation.
4. Approve non-null `full_name VARCHAR(255)` because the immutable UC gives no maximum length.
5. Approve non-null `password_hash VARCHAR(60)` with TypeORM `select: false`, matching bcrypt output.
6. Approve non-null `created_at`/`updated_at DATETIME(3)` with database-managed current timestamps.
7. Approve no role, status, lockout, verification, refresh-token, relationship, cascade, or seed/default-account structure in UC-001.
8. Approve the forward migration and acknowledge that rollback drops the table and therefore needs separate authorization if it contains data.

**Approval question:** Nhà nghiên cứu có phê duyệt nguyên trạng đề xuất schema UC-001 này để tôi đóng băng thành `schema-decision.md`, kích hoạt run đã cấu hình và bắt đầu sinh source không?
