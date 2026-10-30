# Bug-fixing Sub-prompt — repair-001

## Run context

- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: technical / runtime
- Requested repair model: gpt-6.1-sol / medium / standard; effective runner telemetry unavailable.
- Evidence: Docker reports frontend binding `0.0.0.0:8081` and `[::]:8081`, while the approved researcher runtime scope is localhost:8081. Backend already binds to 127.0.0.1:3001.
- Error fingerprint: frontend-compose-port-all-interfaces
- Source revision before repair: sha256:641254d454485b1d27c2c07b1148e98470d255b3155ead018b56e32e8771b127
- Automatic start: 2026-10-28T02:04:20.594+07:00 / 1793127860595
- Frozen SR objective: none; this is a runtime configuration repair.

## Objective

Bind the frontend published port to 127.0.0.1 in finalsource/compose.yaml, keeping the configured port and internal networking. Recreate only the affected service and verify its published address and UI/API reachability.

## Mandatory boundaries

Make only this port-binding correction. Preserve all business rules, APIs, schema, permissions, assets, environment secrets and existing volumes. Do not broaden exposure, change dependencies or alter UI. No tests/test cases. Preserve first_pass_security.

## Required completion

Record the resulting source revision, bounded Docker binding/reachability evidence, dedicated end timestamp and one repair telemetry entry; recalculate canonical metrics.
