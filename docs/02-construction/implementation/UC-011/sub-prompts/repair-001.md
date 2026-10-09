# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-011 - View Expense Details by Category`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-011-security-coding-prompt.md / Approved`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-011/sub-prompts/repair-001.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `Docker Compose MySQL runtime startup`
- Error evidence: `security-vibe-coding-database-1 repeatedly exits during InnoDB initialization with MY-012584 io_setup() failed with EAGAIN, MY-012954 Cannot initialize AIO sub-system, and dependency failed to start; other project containers remain untouched.`
- Error fingerprint: `mysql-8.4-innodb-native-aio-eagain`
- Expected behavior / unmet requirement IDs: `Docker runtime gate; no frozen Prompt E SR is directly repaired`
- Source revision before repair: `sha256:7b40f0bee2b0753f1ffb477d94837ebc391e8dbc6dce178514daece41086f208`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-09T19:07:44.212+07:00 / 1791547664212`

## Objective

Allow the UC-011 MySQL 8.4 container to initialize under the observed host AIO-resource constraint by disabling native Linux AIO for this database process only.

## Root cause and bounded correction

The host is concurrently running several independent MySQL containers. The new UC-011 database process cannot allocate an asynchronous I/O context and aborts before health checks can pass. Add only the MySQL server option `--innodb-use-native-aio=0` to the UC-011 database service. This changes neither schema, data, API behavior, authorization, nor other running environments.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- MUST NOT stop, remove or modify other UC containers.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Preserve already-correct functionality and unrelated user changes.
- Generate source/configuration corrections only. Do not create or run tests or test cases.

## Required completion

Validate Compose configuration, rebuild/start the current stack, and confirm database, backend and frontend health without exposing secrets. Capture the automatic end timestamp after correction and runtime evidence, then append this repair to the canonical audit through `$audit-generation-metrics` while preserving immutable first-pass results.
