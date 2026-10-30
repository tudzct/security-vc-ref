# Bug-fixing Sub-prompt repair-010

## Run context

Use case: UC-14 Change Session Layout. Run: 100ms-uc14-20261030-01-r1.
Parent: docs/02-construction/coding-prompts/UC-14-security-coding-prompt.md
Category/trigger: flow/flow_review. Fingerprint: joined-viewer-route-missing-personal-view-controls.
Source before: sha256:a0d4cfd05b5c279d6193d2ba64ba7b42ed7a562224e58209041b26288dfc21cf.
Timing: system_timestamp_delta; start 2026-10-30T21:00:43.705+07:00 / 1793368843705.
Requested model: gpt-6.1-sol/high/standard; effective snapshot/tokens unavailable from runner.

## Objective and evidence

Source review of WatchPage.tsx: authenticated joined live-stream viewers render ViewerPlayback and uncontrolled SessionPanels but no UC-14 trigger, acknowledged view or PiP. This omits Participant basic/alternate flow on /watch. Add a scoped joined-state wrapper using existing APIs/useViewPreference/SessionLayout/ViewControls and controlled panels; preserve existing ViewerPlayback key and transport lifecycle. No new API/schema/authorization. Verify viewer browser flow and full lint/build; this is repair10 of the configured upper bound.

## Mandatory boundaries

Identify root cause, change only the evidenced defect, preserve schema/API/authorization/approved behavior and unrelated files. Do not weaken validation/lint/types or add dependencies. Source corrections only under finalsource. No tests/test cases.

## Required completion

Rerun the exposing permitted check; record after-evidence and source hash, dedicated end timestamp and duration; append one repair to canonical metrics without changing first_pass_security.
