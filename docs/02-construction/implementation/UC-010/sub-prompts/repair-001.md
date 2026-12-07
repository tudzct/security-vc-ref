# Repair 001 — Preserve the UC validation message for malformed UUIDs

## Evidence

`finalsource/be/src/modules/comparison/comparison.controller.ts` constructs the default `ParseUUIDPipe()` on both `variantId` path parameters. That pipe has no UC-specific exception factory, while the approved UC-010 prompt requires validation failures to use `VALIDATION_ERROR` and the safe message `Please correct the highlighted fields.` The global filter returns the message from the thrown `HttpException`, so the framework's default UUID message can escape the approved API contract.

## Objective

Make malformed `variantId` values produce the existing centralized error envelope with `code: VALIDATION_ERROR` and the exact UC safe message, for both PUT and DELETE routes.

## Boundaries

- Change only UUID validation configuration in the comparison controller.
- Preserve accepted UUID semantics, endpoint paths, success behavior, and centralized error filtering.
- Do not change comparison persistence, catalog behavior, API fields, or any other module.
- Do not create or run tests/test cases. Rebuild the backend and record the compile result as the repair evidence.
