# UC-009 API amount-semantics decision

- Status: Approved
- Approved by: NguyenCaoThiem
- Approved at: 2026-10-09T14:05:53.499+07:00, through explicit confirmation in the active Codex chat
- Source discrepancy: the immutable UC9 success examples contain both a negative and a positive `amount` while labeling both transactions as `Expense`; the existing database contract stores transaction magnitudes under `CHECK (amount > 0)`.

## Approved downstream normalization

- Preserve the existing positive database magnitude and schema; no migration is required.
- In the UC9 account-details response, serialize `Expense` as a negative amount and `Revenue` as a positive amount.
- Preserve the UC field name `amount` and transaction `type`; do not modify the immutable UC file.
- Apply the sign exactly once at the response boundary. Frontend formatting must not negate the value again.
- This decision resolves the contradictory sample values without weakening the existing database invariant.
