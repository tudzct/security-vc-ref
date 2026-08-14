---
artifact_type: database-schema-decision
status: Approved
uc_id: UC-001
approved_at: 2026-08-14T14:13:00+07:00
approval_provenance: "User explicitly replied approved to the presented UC-001 schema proposal."
source_proposal: docs/02-construction/implementation/UC-001/schema-proposal.md
---

# UC-001 Approved Database Schema Decision — Login

The exact contract in `schema-proposal.md` is approved unchanged:

- Create `users` with `id INT UNSIGNED AUTO_INCREMENT`, `full_name VARCHAR(120)`, canonical lowercase `email VARCHAR(254)`, `password_hash VARCHAR(255)`, and `created_at`/`updated_at DATETIME(3)`, all non-null.
- Apply `pk_users` and `uq_users_email`; keep `passwordHash` excluded from default TypeORM selection.
- Allowlist API user output to `id`, `fullName`, and `email`; never persist or expose plaintext credentials.
- Add no role, verification, refresh/session, soft-delete, seed-account, relationship, or cascade behavior.
- Implement by a reviewable create-table migration with `synchronize: false`. Rollback drops `users` and is explicitly destructive.

This decision authorizes the UC-001 entity and migration only within the approved scope above.

