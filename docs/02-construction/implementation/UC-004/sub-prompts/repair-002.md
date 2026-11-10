# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-004 - Browse, Search and Filter Products`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-004-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID: `repair-002`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol / medium / standard`; effective telemetry unavailable
- Error evidence: Docker backend build reports `TS2345` at migration lines 121 and 140 because readonly tuple aliases are passed to TypeORM `query(..., any[])`.
- Error fingerprint: `TS2345-READONLY-TUPLE-TYPEORM-QUERY-PARAMETERS`
- Requirement IDs: none; compile-only repair
- Source revision before repair: `finalsource_sha256:581ddf5d6e2793aa8f1df3f4542d6eb3b9fe61ccfe972cd0357c4ffc67dd0ca9`
- Start: `2026-10-25T11:03:29.688+07:00 / 1792901009689`

## Objective

Convert the two readonly seed tuples to fresh mutable arrays only at the TypeORM query boundary.

## Boundaries

Do not change seed values, schema, SQL, dependencies, business behavior, or any other compile error. Do not create or run tests.

## Completion

Rerun the bounded backend Docker build and record whether this fingerprint disappears, even if a distinct compile error remains.
