# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 5
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-014/sub-prompts/repair-005.md`
- Category / trigger: FLOW / RUNTIME
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: RUNTIME
- Error evidence: Authenticated direct API navigation to `GET /api/v1/account/browsing-history?q=uc14-diagnostic-no-match-6b82f` returned a successful payload with `enabled: 1` (number), while the FE requires a boolean and displayed its generic load error. `setPreference` also strictly compares `state.enabled` with a boolean.
- Error fingerprint: `UC014_MYSQL_TINYINT_ENABLED_BOOLEAN_HYDRATION`
- Expected behavior / unmet requirement IDs: Prompt A/B, preference payload enabled boolean and stable revision semantics
- Source revision before repair: `sha256:0feae448db055476d19d912ef525de9a64f066a8bbc285f31956a8d229a84be7`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T02:58:54.854+07:00 / 1796327934854`

## Objective

Normalize the MySQL tinyint preference column to a boolean on ORM hydration and writes so service comparisons and API responses follow the approved boolean contract.

## Mandatory boundaries

- Do not change table schema, migration, API shape or preference behavior.
- Preserve false/true semantics and do not modify unrelated entities.
- Do not add or run tests/test cases.

## Required completion

Build BE and verify through the Docker runtime that the authenticated GET payload exposes a JSON boolean and the page loads. Capture the repair end timestamp after evidence, append one flow repair record, and preserve the first-pass audit snapshot.
