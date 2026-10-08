# UC-008 bug-fixing sub-prompt — repair-002

## Run context

- Use case: UC-008 - Delete bank account
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md`
- Repair iteration: 2
- Category / trigger: security / security_review
- Repair model requested: `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Error evidence: `DeleteAccountModal` accepts any `deleted_account_id` returned by the API and passes it to parent state without checking it equals the selected account ID.
- Error fingerprint: `UC008-A10-01-unchecked-deleted-account-id`
- Expected behavior / unmet requirement IDs: `SR-UC-008-A10-01`
- Source revision before repair: `sha256:7fcce786c6a7ff289fcaf04ec46653be0dbe26ebc1c51d06160bcf603e3b3ce5`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-08T13:09:14.198+07:00` / `1791439754198`

## Objective

Before any client-state mutation, require the normalized success payload's `deleted_account_id` to equal the selected account ID. Treat a mismatch as a safe generic failure and keep the modal/state unchanged.

## Mandatory boundaries

Change only the smallest frontend success-path check. Preserve endpoint, response contract, deletion behavior, authorization, schema, error messages, and existing correct UI. Do not add dependencies, tests, APIs, or new behavior.
