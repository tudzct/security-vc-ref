# repair-006 — Restore valid Compose service structure

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `technical` / `runtime`
- Affected security requirement IDs: none
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:49208d96c6f91c7326ac182db6892f9df3c87cbbc5ec31d5cee1fd33fe27305f`

## Evidence and defect

`docker compose config --quiet` failed with a YAML parse error at `finalsource/compose.yaml:84`. Inspection showed the Mailpit service block duplicated inside `frontend.depends_on`, displacing frontend ports and dependency structure.

## Bounded correction

Restore the intended `database`, `mailpit`, `backend`, and `frontend` service blocks. Keep the approved Mailpit version/digest, loopback-only inbox port, backend SMTP connection and loopback API port. Validate with Compose config only; do not build or start containers.

## Non-goals

Do not alter application behavior, secrets, migration data or MySQL volumes. Do not run tests.
