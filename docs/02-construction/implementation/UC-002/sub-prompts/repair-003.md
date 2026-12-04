# Repair 003 — Backend auth lint

## Objective
Resolve the backend ESLint failures observed after the UC-002 source build.

## Evidence
`npm run lint` reports unsafe return values from email transforms in `login.dto.ts` and the existing shared `register.dto.ts`; unsafe `any` access in `rate-limit.guard.ts`; and unnecessary TypeORM query-result assertions in `rate-limit.service.ts`. The backend Docker build succeeds, but the repository lint gate fails.

## Change
Type the transform inputs/outputs as `unknown`, narrow request body/path before use, and give the TypeORM query calls explicit generic result types instead of redundant assertions. Preserve all runtime normalization, route matching and rate-limit behavior.

## Boundaries
Keep the changes limited to auth DTO/guard/rate-limit typing. Do not suppress lint rules, change API behavior, modify schema, add dependencies, or create/run tests. Do not use security-resource or assessment information.

## Verification
Rerun backend `npm run lint` and the Compose backend build.
