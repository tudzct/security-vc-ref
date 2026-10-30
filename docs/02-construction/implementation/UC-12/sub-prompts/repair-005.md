# repair-005 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: ui / runtime
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:79304927ed7fe45e19d11df0ed67eade777d456ee78c37b2c28d61315fb51c8b
Fingerprint: joined-device-trigger-covered-by-reactions
Evidence: docs/03-audit/UC-12/broadcast-device-flow-before-repair005.json: native publisher connected, but Device settings click times out before opening; reaction-layer is fixedleft24bottom24z40 while new triggerleft16bottom16z31 overlaps it
Automatic start: 2026-10-30T04:03:35.971+07:00 / 1793307815972

## Objective

Move only the UC-12 fallback launcher into an available area below the header, above content overlays, and keep its modal above existing background control layers. Preserve native preview settings binding and all existing reaction/chat/roster/share controls. Rebuild FE and repeat real connected-publisher track replacement.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
