## Run context

- Use case: `UC-003 - Recover Password`
- Parent prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair ID: `repair-002`
- Category / trigger: `technical / runtime`
- Error evidence: backend environment validation requires `RECOVERY_HMAC_SECRET` and `FRONTEND_BASE_URL`, but `finalsource/compose.yaml` does not pass either value.
- Error fingerprint: `uc003-compose-missing-recovery-runtime-environment`
- Source revision before: `sha256:9ed405b5ef906dc784f1be2715eb8a5a7adf48591baaff6e40d95832d4142ce6`
- Timing start: `2026-09-23T12:37:32.797+07:00` / `1790141852798`

## Objective

Wire the already-approved UC-003 recovery configuration into Compose and the committed environment example without supplying or exposing a real secret.

## Boundaries

- Add no new application behavior, dependency, API, schema, test, or test case.
- Require the recovery HMAC secret through Compose interpolation and derive the public frontend URL from the configured loopback application port.
- Keep the real `finalsource/.env` untracked and untouched.
- Validate Compose configuration only after the researcher supplies the secret locally.
