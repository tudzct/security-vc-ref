# Bug-fixing Sub-prompt — repair-001

## Run context

- UC-15 — Pin or Spotlight a Participant
- Run: 100ms-uc15-20261030-01-r1
- Parent: docs/02-construction/coding-prompts/UC-15-security-coding-prompt.md
- Category / trigger: ui / ui_review
- Model: gpt-6.1-sol, high, standard; effective runner telemetry unavailable.
- Fingerprint: UC15-tile-menu-unavailable-Inter-colon-font-family
- Evidence: docs/03-audit/UC-15/repair001-font-before.json; frozen Inter visual target versus serif screenshot.
- Affected requirement: Prompt B frozen typography; no frozen SR directly repaired.
- Source revision before: sha256:a99920ae8d252e90ac090f77367f600a7b04055fd332d335564f470b88b17276
- Automatic start: 2026-10-30T21:44:01.355+07:00 / 1793371441355
- Timing: system_timestamp_delta

## Objective

Replace unavailable colon-suffixed Inter font-family aliases in FocusMenu.tsx with the registered Inter family while retaining the captured weight, size, tracking, line-height, hierarchy and assets. The same shared component must correct reference and live menus.

## Mandatory boundaries

Change only this evidenced font mismatch. Preserve approved behavior, API, schema, authorization, other UI and frozen inputs. Do not add dependencies, tests or test cases. Preserve first_pass_security and generation timing.

## Required completion

Rebuild frontend in Docker, rerun strict lint, recapture the affected native menu at its natural viewport and compare with the frozen reference, inspect computed font and live menu. Capture dedicated end timestamp and append one UI repair entry with before/after evidence; recalculate and check metrics.
