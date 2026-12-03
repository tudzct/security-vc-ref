# UC-011 Repair 001 — Frontend TypeScript compile

## Run context

- Use case: UC-011 — Manage Account Profile
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-011-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-011/sub-prompts/repair-001.md`
- Category / trigger: technical / compile
- Requested model tuple: `gpt-5.6-luna`, Luna Medium, medium/standard; effective tuple unavailable from runner telemetry
- Error source: frontend `npm run build`
- Error evidence: `src/pages/account/AccountProfilePage.tsx` lines 49, 57–59 fail TS2339 because menu item union has no common `disabled`, `to`, and `current` properties.
- Error fingerprint: `TS2339-account-navigation-discriminant`
- Expected behavior / unmet requirement IDs: preserve existing account sidebar link and disabled-item rendering; no security SR directly repaired
- Source revision before repair: `sha256:05c3de1c103ef5e41749a26042d74aff728b279f3d2eadbdc426b484abd25f9d`
- Dedicated timing method: `system_timestamp_delta`

## Objective

Give the account navigation items a typed discriminated union so TypeScript can narrow disabled and navigable links. Preserve link labels, routes and styling.

## Mandatory boundaries

- Fix only the evidenced compile error in `AccountNavigation`.
- Do not change approved business rules, API contracts, schema, auth policy, or unrelated lint findings.
- Do not add tests or test cases.

## Execution telemetry

- Automatic start: `2026-12-03T16:28:42.740+07:00` / `1796290122741`
- Automatic end: `2026-12-03T16:29:17.093+07:00` / `1796290157093`
- Source revision after repair: `sha256:09791765efd21e46e324cb3351176f08958e3beaa76502ca17e1cd9cf7151550`
- Duration: `34.352` seconds
- Effective model and token counters: unavailable in retained runner telemetry
- Status: resolved (`npm run build` passed); separate lint and Docker runtime findings remain outside this repair objective.
