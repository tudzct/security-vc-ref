# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 9
- Repair ID and sub-prompt path: `repair-009 / docs/02-construction/implementation/UC-014/sub-prompts/repair-009.md`
- Category / trigger: Flow / FLOW_REVIEW
- Error source: immutable UC-014 exception flows E.2 and E.5
- Error evidence: If preference PUT has no usable response, the page kept the previous value as confirmed, allowed further toggles, and offered no read to reconcile server state. A 401 from this control also did not clear expired account state and navigate to sign-in.
- Error fingerprint: `UC014_PREFERENCE_UNKNOWN_STATE_NOT_RECONCILED`
- Requirement IDs: none (UC behavior and exception correction)
- Source revision before repair: `sha256:32b7179dcbc7bcc28d81c3846c1b7a22fed7dd19a2ca83374f305711703fbfd8`
- Requested model: Luna Medium (`gpt-5.6-luna`), Medium / Standard; effective telemetry unavailable
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T03:19:44.646+07:00 / 1796329184647`

## Objective

Mark an unresolved preference response as unknown, disable further changes, and provide a read action that confirms the persisted value. Handle 401 by clearing account state and returning to sign-in.

## Mandatory boundaries

- Keep UC-014 unchanged.
- Do not change the preference API or persistence semantics.
- Do not add dependencies or tests/test cases.

## Required completion

Build FE, run targeted lint, rebuild the Compose frontend, and use a bounded backend outage to verify unresolved state, disabled switch, and successful read reconciliation after recovery. Capture the end timestamp after runtime evidence and append one flow repair record.
