# repair-001 — Narrow nested checkout payload records for strict TypeScript compilation

Docker Compose frontend build fails in `finalsource/fe/src/api/checkout.ts` with `TS18046` because `isRecord(value.totals)` and `isRecord(value.options)` do not preserve usable narrowing when the nested properties are accessed later inside array callbacks.

Observed evidence:

- `src/api/checkout.ts(149,97): error TS18046: 'value.totals' is of type 'unknown'.`
- `src/api/checkout.ts(158,62): error TS18046: 'value.options' is of type 'unknown'.`
- `src/api/checkout.ts(158,100): error TS18046: 'value.options' is of type 'unknown'.`

Objective: make the smallest strict-TypeScript correction in the two payload guard functions so the already intended runtime validation remains unchanged and the frontend Docker build passes. Preserve the existing normalized-envelope contract and all validation conditions. Use local narrowed record variables (or an equivalently safe narrowing), without `any`, non-null assertions, broad casts, dependency changes, API changes, UI changes, schema changes, tests, or unrelated formatting.

Source revision before repair: `sha256:c1c5be5e24e5b82b9f187a07f282924f2b46c76991859d75acea3d1e5702e6cf`.

After the edit, rerun the Docker Compose build stage that exposed the defect. Do not read or use any security resource, security requirement, scanner finding, or security assessment.
