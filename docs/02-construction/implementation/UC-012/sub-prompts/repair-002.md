# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-012 - Change Password While Signed In`
- Parent prompt: `docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md`
- Category / trigger: `flow / flow_review`
- Error evidence: `ChangePasswordAdmissionGuard` delegates a missing/expired/ineligible session to the shared session service, which emits `Please sign in to continue.` rather than UC-12's exact `You must sign in to continue.` message.
- Error fingerprint: `UC012-ADMISSION-401-MESSAGE-MISMATCH`
- Affected checkpoint: `E.3 UNAUTHENTICATED`
- Source revision before: `sha256:566683118ca7865bfa8dbaf0ccd4ed3c261bc1a27914fab1c428d41f99980b01`
- Start: `2026-10-28T00:54:52.807+07:00` / `1793123692808`

## Objective

Map authentication rejection at this endpoint to the exact UC-12 401 contract while preserving server-side session validation and ensuring no rate-limit budget is consumed.

## Boundaries

- Change only the endpoint admission mapping.
- Do not weaken authentication or change shared UC-02 contracts.
- Do not create tests or test cases.
