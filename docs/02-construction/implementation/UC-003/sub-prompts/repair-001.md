## Run context

- Use case: `UC-003 - Recover Password`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID: `repair-001`
- Category / trigger: `security / security_review`
- Requested model: `gpt-5.6-sol`, low reasoning, standard mode; effective telemetry unavailable
- Error evidence: `ForgotPasswordDto` applies `@IsEmail()` to the raw browser value before `AuthService.forgotPassword()` trims and lowercases it. A valid address with surrounding whitespace is therefore rejected before approved normalization.
- Error fingerprint: `uc003-forgot-email-normalization-after-dto-validation`
- Unmet requirement: `SR-UC-003-A07-04`
- Source revision before repair: `sha256:ee3eb8d88a14ab1a9b24df706aadaa167d6c8605b4b65a32753f304a7770d8e9`
- Timing start: `2026-09-23T12:34:04.250+07:00` / `1790141644250`

## Objective

Normalize the forgot-password email by trimming surrounding whitespace and lowercasing it before class-validator email validation, without weakening format or maximum-length validation and without changing any API, schema, authorization, or other behavior.

## Boundaries

- Change only the UC-003 forgot-password DTO normalization boundary.
- Preserve global whitelist/unknown-property rejection and service-side normalization.
- Add no dependency, endpoint, entity, migration, test, or test case.
- Re-run the backend build and the narrow source review that exposed the error.
