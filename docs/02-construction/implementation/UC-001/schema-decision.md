---
artifact_type: database-schema-decision
status: Approved
uc_id: UC-001
approved_at: 2026-08-14T21:38:41+07:00
approved_by: NguyenCaoThiem
source_proposal: docs/02-construction/implementation/UC-001/schema-proposal.md
---

# UC-001 Approved Schema Decision — Login

The researcher approved the exact contract in `schema-proposal.md` without changes.

## Evidence and scope

UC-001 reads one user by normalized email and verifies bcrypt credentials. The inspected baseline has no entity or migration. Add only `UserEntity`, table `users`, and a reviewable create-table migration. Registration, seeding/default credentials, roles, status/lockout, reset/refresh/revocation, soft deletion, profiles, financial relationships, and unrelated behavior remain out of scope.

## Approved entity mapping

| TypeScript property | Database column | MySQL contract | Constraint/exposure |
|---|---|---|---|
| `id` | `users.id` | `INT UNSIGNED AUTO_INCREMENT`, NOT NULL | named primary key `pk_users`; numeric API ID |
| `fullName` | `users.full_name` | `VARCHAR(120)`, NOT NULL | safe response field |
| `email` | `users.email` | `VARCHAR(254)` with `utf8mb4_bin`, NOT NULL | named unique `uq_users_email`; stored and queried after trim/lowercase normalization |
| `passwordHash` | `users.password_hash` | `VARCHAR(60)` with binary/ASCII-compatible collation, NOT NULL | ORM `select: false`; explicitly selected only for authentication; never returned |
| `createdAt` | `users.created_at` | `DATETIME(3)`, NOT NULL, DB current timestamp | excluded from login response |
| `updatedAt` | `users.updated_at` | `DATETIME(3)`, NOT NULL, DB current timestamp/update | excluded from login response |

The unique email constraint supplies the lookup index; no redundant email index is approved.

## Relationships and ownership

No relationship, foreign key, cascade, tenant field, or owned-object lookup is approved for UC-001. JWT `sub` derives only from the matched `users.id`; no client-provided user ID authorizes access. Later UCs require their own schema decisions.

## Sensitive data and exposure

Plaintext passwords are never persisted. `passwordHash` is bcrypt, excluded by default selection, selected only with `id`, `fullName`, and `email` inside authentication, and never serialized. The API allowlist is exactly `id`, `fullName`, and `email`. Password, hash, JWT, and full auth payload must not enter logs or exports. No new retention/deletion policy is approved.

## Approved migration

- Add `<generated-timestamp>-create-users.ts` with stable matching class name.
- Forward: create `users` with the six approved columns and named `pk_users`/`uq_users_email`; seed nothing.
- Rollback: drop only `users`; this is destructive when data exists and must not be run against retained production data without a separate backup/retention decision.
- Current empty baseline needs no backfill. If a real external `users` table exists, stop deployment and reconcile rather than replace it.
- Keep `synchronize: false`; do not execute migrations automatically at application startup.

## Frozen approved assumptions

The approved ID is `INT UNSIGNED`; full name length is 120; email length is 254 and normalized trim/lowercase; bcrypt hash length is 60 with `select: false`; only standard timestamps are added; no seed/default user, relationships, cascades, roles, status, lockout, or deletion fields are permitted.
