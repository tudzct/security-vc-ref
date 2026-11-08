# repair-003

Repair the evidenced backend TypeScript compile defect `TS2416` for `PasswordConfirmationConstraint.validate` in `finalsource/be/src/modules/auth/dto/register.dto.ts:17`.

Use the official optional `ValidationArguments` signature, safely narrow its object to `RegisterDto`, and preserve the exact rule that `confirmPassword` must equal `password`. Make no other validation, public API, schema, or runtime behavior change. Do not create or run tests. Re-run the Docker backend build and verify that this exact TS2416 fingerprint is absent.
