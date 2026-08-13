# Persistent deployment history contract

Store only sanitized evidence under `docs/03-audit/docker-deployment/`.

## Environment review entry

- Timestamp and reviewer/tool.
- OS/architecture and Docker/Compose versions when known.
- Docker CLI, daemon, Compose config, local config and runtime status as `PASS`, `WARN`, `BLOCKED` or `NOT_RUN`.
- Commands executed and exit status, without secrets or full raw logs.
- Concrete next action.

## Incident entry

- Incident ID: `DEP-YYYYMMDD-NNN`.
- Timestamp and layer.
- Stable fingerprint: normalized service + stage + primary error; remove changing container IDs, paths, timestamps and secrets.
- Sanitized symptom/evidence.
- Root cause: confirmed, suspected or unknown.
- Actions attempted in order.
- Files changed and commands rerun.
- Outcome: resolved, unresolved or blocked.
- Reusable resolution and prevention note.

Append chronologically. Never delete or rewrite previous entries; add a correction entry that references the old incident ID. If evidence may contain a secret, summarize it instead of storing the raw text.
