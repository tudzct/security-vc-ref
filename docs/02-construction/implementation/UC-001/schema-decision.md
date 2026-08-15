---
artifact_type: database-schema-decision
status: Approved
uc_id: UC-001
proposal: docs/02-construction/implementation/UC-001/schema-proposal.md
approved_by: NguyenCaoTHiem
approved_at: 2026-08-15T17:18:00+0700
approval_source: researcher message "Approved"
---

# UC-001 Approved Database Schema — Login

The researcher approved the complete contract in `schema-proposal.md` unchanged. The frozen contract is:

| Entity property | Table/column | MySQL type | Null/default | Constraint/index |
|---|---|---|---|---|
| `id` | `users.id` | `INT UNSIGNED` | not null, auto-increment | `pk_users` |
| `email` | `users.email` | `VARCHAR(254)` | not null, no default | `uq_users_email`; normalized lowercase; existing case-insensitive `utf8mb4` collation |
| `fullName` | `users.full_name` | `VARCHAR(255)` | not null, no default | none |
| `passwordHash` | `users.password_hash` | `VARCHAR(60)` | not null, no default; TypeORM `select: false` | none |
| `createdAt` | `users.created_at` | `DATETIME(3)` | not null; current timestamp(3) | none |
| `updatedAt` | `users.updated_at` | `DATETIME(3)` | not null; current timestamp(3), updated on modification | none |

- Table: `users`, InnoDB, existing database `utf8mb4` case-insensitive collation.
- No role, status, lockout, verification, refresh token, relationship, cascade, seed or default account.
- Only `id`, `fullName`, `email` may be returned. Password hash is explicitly selected only for bcrypt comparison and never logged/exported.
- Migration creates the table/constraints without backfill. Rollback drops `users`; if data exists, rollback requires separate explicit researcher approval.
- `synchronize: false` remains unchanged. If an unmanaged `users` table exists, stop rather than overwrite it.

This decision freezes every assumption and migration boundary listed in the Draft proposal; implementation must not silently widen it.
