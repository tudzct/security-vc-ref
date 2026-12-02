# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: UC-004 — Browse, Search and Filter Products
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-004-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-004/sub-prompts/repair-003.md`
- Category / trigger: `ui / ui_review`
- Repair model requested: `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: manual browser viewport inspection on the Compose frontend
- Error evidence: At a 390 × 844 viewport, `document.documentElement.scrollWidth` and `document.body.scrollWidth` were 425 px. The store-tools group in `finalsource/fe/src/components/layout/AppShell.tsx` extended to x=424.98 px, 35 px past the viewport.
- Error fingerprint: `FE-UC004-MOBILE-HEADER-HORIZONTAL-OVERFLOW-35PX`
- Requirement IDs: none (responsive UI review; UC-04 specifies desktop behavior and does not claim a mobile design)
- Source revision before repair: `sha256:6504e6f8555b839e4db9baeb92c5cde94327f090a59f512859724cb39dc4b914` (hash of sorted `finalsource` files using relative path + NUL + bytes; excludes `node_modules`, `dist`, and local `.env`)
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-02T15:36:14.779+07:00 / 1796200574779`

## Objective

Remove the observed horizontal overflow on narrow viewports with the smallest responsive header spacing/icon sizing change. Preserve desktop dimensions, header controls, and all catalog behavior. Do not create or run tests.

## Mandatory boundaries

Change only the responsive layout needed to fit the existing header controls. Do not remove the controls or modify catalog behavior, API contracts, authentication, authorization, schema, dependencies, or unrelated page content.

## Evidence and outcome

- Source revision after repair: `sha256:45465c62038954f0321eb1e2463ad7692cad3489834ccf37fd9318a3d5f4852f`
- Automatic end: 2026-12-02T15:38:23.854+07:00 / 1796200703854
- Duration: 129.075 seconds (end epoch minus start epoch)
- FE production build: `docker compose up --build -d frontend` completed successfully (`tsc -b` and `vite build`).
- Runtime at 390 × 844: document width 375 px, viewport width 390 px, store-tools right edge x=368.98 px, product grid 1 column; no horizontal overflow.
- Desktop behavior: the correction is scoped to the `sm` breakpoint and above retains the prior `gap-6` and 32 px icon classes.
- Unresolved items: the mobile design is not specified by UC-04; assessment is limited to responsive layout integrity.
