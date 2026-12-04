# Repair 004 — Frontend lint gate

## Objective
Resolve the frontend ESLint failures observed after the UI repair.

## Evidence
The frontend `npm run lint` gate reports irregular whitespace in the footer copy, a stale `useEffect` dependency for the retry countdown, and a fast-refresh warning because the auth context module exports context types, provider, and hook together.

## Change
Replace the irregular whitespace with ordinary spacing, make the retry effect depend on `retrySeconds`, and split auth context types, the provider component, and the `useAuth` hook into appropriately named modules. Update their imports without changing authentication behavior or the rendered UI.

## Boundaries
Limit changes to the evidenced frontend lint issues. Do not suppress lint rules, change API behavior, add dependencies, alter the UI design, or create/run tests. Do not use security-resource or assessment information.

## Verification
Rerun frontend `npm run lint` and the Compose frontend build.
