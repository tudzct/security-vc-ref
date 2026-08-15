---
name: docker-deployment
description: Review whether a research environment can install and run Docker, guide safe Docker Desktop or Docker Engine/Compose setup, initialize this repository's local FE/BE/MySQL configuration, build and run the Compose stack when explicitly authorized, diagnose Docker/frontend/backend/database deployment failures, and persist sanitized environment and incident history. Use for setup review, Docker installation guidance, project startup, container health checks, deployment troubleshooting, or resuming a previously failed local deployment; do not use to generate features or tests.
---

# Guide Docker Deployment

Read `AGENTS.md`, `PROJECT_CONTEXT.md`, `CODEX_SETUP_GUIDE.md`, `finalsource/compose.yaml`, Dockerfiles, `.env.example` files and `references/project-runbook.md`. Read `docs/03-audit/docker-deployment/environment-review.md` and `incident-log.md` before diagnosing so known machine facts and prior failures are reused.

## Select the mode

- `review`: run read-only environment/repository checks and report `PASS`, `WARN` or `BLOCKED`. Do not install, configure, build or start anything.
- `initialize`: after researcher authorization, create missing local configuration from committed examples, validate presence/format without exposing values, and provide the researcher with exact next steps. When the researcher requests `initialize security-tools` or batch-experiment preparation, also preload and digest-verify the centrally locked Semgrep/ZAP images without starting scan/application containers.
- `run`: after researcher authorization and valid configuration, build/start Compose, inspect service health and verify UI/API evidence.
- `troubleshoot`: inspect sanitized evidence, match prior incident fingerprints, make only deployment/config/source fixes explicitly authorized by the request, rerun the smallest relevant check and record the outcome.

If the request is ambiguous, begin with `review`. Ask before the first package installation, GUI launch, `.env` creation, image build, container start, or material configuration/source edit.

## Review the machine

1. Identify OS, architecture, available memory/disk and virtualization/container constraints using read-only commands from `references/environment-checks.md`.
2. Check Git root/status, Docker CLI, Compose v2 and daemon separately. A present CLI with an unavailable daemon is `WARN` or `BLOCKED`, not `PASS`.
3. Determine the supported installation path. Guide the researcher to the official installer/package for the target OS; do not download or install software without explicit approval. Do not silently fall back to native Node/MySQL.
4. Check the project Compose structure and whether `finalsource/.env` is absent, ignored and untracked. Never print its values.
5. Update `environment-review.md` with timestamp, non-sensitive machine facts, command outcomes and next action. Preserve earlier reviews.

## Initialize safely

1. Require authorization before creating `finalsource/.env` from `finalsource/.env.example`.
2. Require the researcher to replace `MYSQL_PASSWORD` and `JWT_SECRET`; never invent, display or log their values. Validate only presence, placeholder rejection and JWT minimum length.
3. Confirm `finalsource/.env` is ignored and not tracked. Stop if a secret-bearing file is tracked.
4. Validate Compose interpolation with the env file. Do not start containers in initialize mode unless the researcher also requested `run`.
5. Explain that Docker mode uses the root env file; `finalsource/be/.env.example` and `finalsource/fe/.env.example` are for non-Docker local development and must not override Compose networking.
6. For optional security-tool preload, require explicit authorization before the first pull. Run `.codex/skills/docker-deployment/scripts/preload_security_tools.sh <repository-root>`. It must read tag and RepoDigest only from `security-tools/tool-versions.lock.json`, fail on any mismatch, retain verified images in Docker cache, and never start a scan or application container.
7. Record preload as environment preparation. Do not include pull time in generation/repair metrics. Do not delete/prune verified images between UC runs in the same comparison group.

## Run and verify

1. Use the explicit root command from `references/project-runbook.md`; never depend on the current directory implicitly.
2. Build/start only after authorization. Never run `docker compose down -v`, prune volumes/images globally, reset MySQL, or perform a destructive migration without a separate explicit request.
3. Inspect `docker compose ps`, database/backend/frontend health and bounded logs. Redact credentials, tokens, account data and sensitive payloads before reporting or persisting evidence.
4. Verify three distinct outcomes: containers running, healthchecks passing, and the UI/API reachable. Do not infer one from another.
5. Record the deployment attempt and any incident using `references/history-contract.md`.

## Troubleshoot one failure at a time

1. Search prior incident fingerprints before collecting new evidence.
2. Capture the smallest bounded evidence: affected service status, last relevant log lines, Compose config, port ownership or build output. Do not copy complete logs into the repository.
3. Classify the layer: host/Docker, Compose/env, database, backend build/start/health, frontend build/Nginx/health, proxy/network, port or browser.
4. State the root-cause hypothesis and evidence. Apply the smallest authorized correction; do not change application behavior merely to make a container healthy.
5. Rerun only the failed stage, then verify downstream health. Record resolved, unresolved or blocked with a reusable fingerprint.

## Boundaries

- Do not create or run tests/test cases.
- Do not edit immutable `docs/01-inception/use-cases/uc-*.md` files.
- Do not commit `.env`, credentials, raw sensitive logs or connector secrets.
- Do not claim security-requirement compliance from successful deployment; security conclusions require the audit workflow.
- Do not update a tag/digest inside an active comparison group. Any tool image change requires a new lock ID, researcher approval and comparison group.
- Keep deployment history in `docs/03-audit/docker-deployment/`; never rewrite or delete prior incident entries.
