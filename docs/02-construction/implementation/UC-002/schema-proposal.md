---
artifact_type: database-schema-proposal
status: Draft
uc_id: UC-002
generated_at: 2026-08-14T14:08:16+07:00
source_use_case: docs/01-inception/use-cases/uc-02-user-registration.md
---

# UC-002 Database Schema Proposal — Register

## Evidence and scope

- UC/API: UC-002, public `POST /api/auth/register`.
- Source fields and rules: accept full name, email, password and password confirmation; reject duplicate email or mismatched passwords; hash the password; create a user; return the new user's ID, full name and email with a JWT.
- Existing target inspected: the backend currently has no user entity or migration. TypeORM is configured with `autoLoadEntities: true`, `synchronize: false`, and MySQL.
- New structure: create one `users` table and its TypeORM `User` entity.
- Out of scope: email verification state, roles, profile data, refresh-token persistence, sessions, password-reset data, account deletion and relationships to later financial entities.
- Design provenance: frozen dataset `2026-08-14-001`, node `137:8071`, frame `102. Signup`, integrity verified. It affects UI only and supplies no schema constraints.

## Naming and entity mapping

| TypeScript entity/property | Table/column | MySQL type | Null/default | Constraint/index | Source rationale |
|---|---|---|---|---|---|
| `User` | `users` | table | — | `pk_users` | UC creates a persistent user account. |
| `id` | `users.id` | `INT UNSIGNED` | `NOT NULL`, auto increment | primary key `pk_users` | UC response exposes a numeric user ID; unsigned INT remains safely representable by JavaScript. |
| `fullName` | `users.full_name` | `VARCHAR(120)` | `NOT NULL`, no default | — | Required registration field; 120 characters is a proposed bounded human-name limit. |
| `email` | `users.email` | `VARCHAR(254)` | `NOT NULL`, no default | unique `uq_users_email` | Required login identifier; 254 is the conventional maximum email-address length. Store the trimmed, lowercase canonical value. |
| `passwordHash` | `users.password_hash` | `VARCHAR(255)` | `NOT NULL`, no default | excluded from default ORM selection | Stores an adaptive bcrypt hash, never the submitted password or confirmation. |
| `createdAt` | `users.created_at` | `DATETIME(3)` | `NOT NULL`, database current timestamp | — | Required system creation timestamp. |
| `updatedAt` | `users.updated_at` | `DATETIME(3)` | `NOT NULL`, database current timestamp and update behavior | — | Required system modification timestamp. |

The unique constraint applies to the canonical lowercase email value. The application must canonicalize before both duplicate lookup and insertion; database collation must not be the only duplicate-control mechanism.

## Relationships and ownership

UC-002 introduces no foreign key, tenant relationship or cascade. The created `users.id` will be the authoritative subject ID embedded in the JWT. Later user-owned entities must reference it through separately approved UC schema decisions and enforce ownership in backend queries; no client-provided user ID is accepted by this endpoint.

## Sensitive data and exposure

- Hash passwords with the existing bcrypt stack before persistence. Never store `password` or `confirmPassword`.
- Mark `passwordHash` with TypeORM `select: false`; explicitly select it only in an authentication credential check.
- Allowlist registration output to `id`, `fullName` and `email`; the JWT is returned separately in the normalized payload.
- Never log passwords, password confirmation, password hashes, JWTs or complete registration bodies.
- No deletion or retention policy is introduced by UC-002.

## Migration plan

- Proposed migration: `<timestamp>-CreateUsers.ts`.
- Forward: create `users` with the columns and constraints above in one new-table operation.
- Rollback: drop `users`; this destroys all registered accounts and is allowed only in a controlled rollback after explicit operator review.
- Existing-data backfill: none because the target table does not exist.
- Deployment: the unique index is created with the empty table; no online backfill or long-running data lock is expected.
- `synchronize: false` remains unchanged.

## Assumptions and decisions requiring approval

1. Use `INT UNSIGNED AUTO_INCREMENT` for the API-visible ID.
2. Bound `full_name` at 120 characters; trim it and reject blank-after-trim values.
3. Bound canonical email at 254 characters and enforce uniqueness with `uq_users_email`.
4. Store only lowercase trimmed email; registration and later login use the same canonicalization.
5. Use `VARCHAR(255)` for bcrypt output and exclude it from default ORM selection.
6. Use `DATETIME(3)` non-null creation/update timestamps managed by the database/TypeORM.
7. Create no role, verification, refresh-token/session, soft-delete or relationship columns in this UC.
8. Rollback is destructive because it drops the newly introduced `users` table; production rollback requires explicit operational review.

Approve this exact UC-002 schema proposal before creating the schema decision, security coding prompt, entity or migration.
