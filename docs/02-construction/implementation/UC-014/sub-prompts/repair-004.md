# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 4
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-014/sub-prompts/repair-004.md`
- Category / trigger: FLOW / FLOW_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: FLOW REVIEW
- Error evidence: `main.ts` converts DTO errors into `BadRequestException({code:'VALIDATION_ERROR', errors})`, but the route-specific branch in `HttpExceptionFilter` only extracts code/errors from `BrowsingHistoryError`. Invalid history DTOs therefore lose the UC-defined validation code and safe field errors.
- Error fingerprint: `UC014_VALIDATION_ERROR_ENVELOPE_DROPS_CODE_AND_FIELDS`
- Expected behavior / unmet requirement IDs: Prompt A, preserve 400 VALIDATION_ERROR and validation errors in the centralized safe envelope
- Source revision before repair: `sha256:1f005c8b3e9ccdbbad4e8c2746195d6ede30c7cecf55d71480238d4b3aedd3b1`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T02:51:05.941+07:00 / 1796327465942`

## Objective

Preserve only the safe validation code and allowlisted field errors for global ValidationPipe exceptions on browsing-history routes, while retaining route-safe messages and the common error envelope.

## Mandatory boundaries

- Do not expose exception strings, SQL, stack traces, request values, session tokens or account identifiers.
- Preserve the approved endpoint, status and schema contracts.
- Do not change other route error handling or add tests.

## Required completion

Run the BE build and targeted lint for the changed filter, capture the end timestamp and append one flow repair record without modifying the immutable first-pass security snapshot.
