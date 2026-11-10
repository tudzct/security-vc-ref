# Repair 002 — UC-005 frontend TypeScript build

## Evidence

Docker Compose frontend build failed in `npm run build` with TS6133 for an unused `navigate` binding and TS2345 because API variant options are nullable while the component selection state accepts only defined strings.

## Bounded repair

- Modify only `finalsource/fe/src/pages/ProductDetailPage.tsx`.
- Remove the unused navigation hook/binding.
- Normalize nullable API option values into the existing partial string selection-state shape before assigning state.
- Preserve API types, runtime behavior, the approved UC-005 scope, and all immutable first-pass audit results.
- Do not add or run tests or test cases.
- Re-run only the Docker Compose build/start gate after the patch.

## Acceptance evidence

The frontend TypeScript/Vite Docker build completes without the recorded TS6133/TS2345 diagnostics, followed by the normal Compose runtime checks.
