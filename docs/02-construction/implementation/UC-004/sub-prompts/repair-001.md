# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-004 - Browse, Search and Filter Products`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-004-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-004/sub-prompts/repair-001.md`
- Category / trigger: `security / security_review`
- Repair model requested: `gpt-5.6-sol / medium / standard`; effective model telemetry unavailable from the local runner
- Error source: first-pass source security review
- Error evidence: `SEC-A09-03` is unmet because rejected malformed catalog queries and catalog service failures return safe errors without an inspectable structured security event (`finalsource/be/src/modules/catalog`, `finalsource/be/src/filters/http-exception.filter.ts`).
- Error fingerprint: `UC004-SEC-A09-03-MISSING-CATALOG-SECURITY-EVENT-LOG`
- Expected behavior / unmet requirement IDs: `SR-UC-004-A09-03`; the correction may also make the previously absent logging scopes for `SR-UC-004-A09-01` and `SR-UC-004-A09-02` inspectable.
- Source revision before repair: `finalsource_sha256:9d777f397b424a1c158a40ea9f45876885d6ef5fb54c00affe22c93f93b70801`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-25T10:58:20.220+07:00 / 1792900700221`

## Objective

Add the smallest centralized, structured security-event logging for UC-004 catalog request rejections and server failures. Log only fixed event metadata and bounded numeric/mapped fields; never log search terms, query values, URLs, error messages, exception objects, stacks, credentials, or sensitive payloads.

## Mandatory boundaries

- Preserve all approved endpoints, response envelopes, schema, authorization, and business behavior.
- Do not add dependencies, screens, endpoints, entities, migrations, or tests.
- Do not weaken validation or expose internal error details.
- Do not mutate `first_pass_security` evidence.

## Required completion

Inspect the centralized exception filter, add fixed catalog-route classification and safe structured log records for 4xx rejection and 5xx failure paths, then run bounded static source checks. Record the resulting source hash, end timestamp, audit evidence, and repair telemetry.
