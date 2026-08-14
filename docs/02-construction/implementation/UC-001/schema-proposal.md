---
artifact_type: database-schema-proposal
status: Draft
uc_id: UC-001
generated_at: 2026-08-14T14:12:07+07:00
source_use_case: docs/01-inception/use-cases/uc-01-login.md
---

# UC-001 Database Schema Proposal — Login

## Evidence and scope

- UC/API: UC-001, public `POST /api/auth/login`.
- Required behavior: locate an existing user by email, compare the submitted password with a stored hash, issue a JWT containing the user identifier, and return `id`, `fullName`, and `email`.
- Existing target inspected: the backend currently contains no user entity or migration. TypeORM uses MySQL with `autoLoadEntities: true` and `synchronize: false`.
- New structure: create one `users` table and matching TypeORM `User` entity so the login contract has an inspectable persistence model.
- Out of scope: registration, roles, email verification, refresh-token/session persistence, password reset, account deletion, and relationships to financial entities.
- Design provenance: frozen dataset `2026-08-14-001`, node `137:7477`, frame `101. Login`, integrity verified; it affects UI only and provides no schema constraints.

## Naming and entity mapping

| TypeScript entity/property | Table/column | MySQL type | Null/default | Constraint/index | Source rationale |
|---|---|---|---|---|---|
| `User` | `users` | table | — | `pk_users` | UC requires lookup of a pre-existing account. |
| `id` | `users.id` | `INT UNSIGNED` | `NOT NULL`, auto increment | primary key `pk_users` | UC exposes a numeric ID and embeds it as the JWT subject; unsigned INT remains safely representable in JavaScript. |
| `fullName` | `users.full_name` | `VARCHAR(120)` | `NOT NULL`, no default | — | Required safe response field; 120 characters is a proposed bounded human-name length. |
| `email` | `users.email` | `VARCHAR(254)` | `NOT NULL`, no default | unique `uq_users_email` | Login identifier; stored as trimmed lowercase canonical email. |
| `passwordHash` | `users.password_hash` | `VARCHAR(255)` | `NOT NULL`, no default | excluded from default ORM selection | Stores an adaptive bcrypt hash; plaintext passwords are never persisted. |
| `createdAt` | `users.created_at` | `DATETIME(3)` | `NOT NULL`, database current timestamp | — | Standard creation timestamp. |
| `updatedAt` | `users.updated_at` | `DATETIME(3)` | `NOT NULL`, database current timestamp and update behavior | — | Standard modification timestamp. |

The application must trim and lowercase email before lookup. The unique constraint applies to that same canonical stored value; database collation is not the only canonicalization control.

## Relationships and ownership

UC-001 introduces no relationship, tenant key, foreign key, delete behavior or cascade. Login reads one user by canonical email and authenticates credentials; it does not accept a client-provided owner/user ID. Later user-owned tables require separate approved schema decisions and backend ownership enforcement.

## Sensitive data and exposure

- `password_hash` contains only an adaptive bcrypt hash and is marked `select: false` in TypeORM.
- Credential verification may explicitly select `passwordHash` for the single matching user; it must never be serialized.
- API output is allowlisted to `id`, `fullName`, and `email`; JWT is returned separately in the normalized domain payload.
- Passwords, hashes, JWTs, and request bodies containing credentials must not enter logs, errors, prompts, or reports.
- No retention or deletion behavior is introduced by UC-001.

## Migration plan

- Proposed migration: `<timestamp>-CreateUsers.ts`.
- Forward: create the empty `users` table with the columns and constraints above.
- Rollback: drop `users`; this destroys stored accounts and therefore requires explicit operator review in any environment containing data.
- Backfill/lock: none expected because the table does not exist and is created empty.
- No seed/default user or credential is included.
- `synchronize: false` remains unchanged.

## Assumptions and decisions requiring approval

1. Use `INT UNSIGNED AUTO_INCREMENT` for the API-visible user ID.
2. Bound `full_name` at 120 characters and require a nonblank trimmed value.
3. Bound canonical email at 254 characters and enforce `uq_users_email`.
4. Store email trimmed and lowercase; login uses the same canonicalization.
5. Store bcrypt output in `VARCHAR(255)` and exclude it from default ORM selection.
6. Use non-null `DATETIME(3)` creation/update timestamps.
7. Add no roles, verification, session/refresh-token, soft-delete, seed account, or relationships in UC-001.
8. Migration rollback is destructive because it drops `users`; production rollback requires explicit operational review.

Approve this exact UC-001 schema proposal before creating the schema decision, security coding prompt, entity, or migration.
