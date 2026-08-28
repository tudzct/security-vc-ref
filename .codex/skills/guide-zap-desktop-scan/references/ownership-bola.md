# Ownership/BOLA track — prerequisite gate

Status: `not_implemented` until a two-user ownership fixture is approved.

This is a targeted authorization assessment, not a broad anonymous scan. Require two dedicated non-production application users, A and B, with distinct accounts and owned object IDs. Keep credentials and tokens runtime-only.

For each ownership-sensitive endpoint, capture a valid request by user A to object A. Replay only within the approved local environment using user B's authenticated context and the same object identifier. Record expected denial, actual status, sanitized response shape, and whether any data or state crossed ownership. Include nested resources such as transactions owned through accounts.

Do not let active scanning create, update, or delete uncontrolled financial data. Use approved seeded objects and bounded cleanup. Stop on ambiguous ownership semantics, missing authorization approval, or any risk of destructive mutation.
