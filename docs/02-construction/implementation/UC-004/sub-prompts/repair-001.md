# Repair 001 — technical compile correction

**Evidence:** The Docker Compose frontend build stopped at TypeScript error TS2322 in `finalsource/fe/src/pages/ShopPage.tsx:380`. `FilterChip` requires one string child, while the price-filter JSX supplies multiple text children and TypeScript infers `string[]`.

**Objective:** Correct the price-filter chip so its label is passed as one string, preserving the existing displayed minimum/maximum amounts and chip-removal behavior.

**Boundaries:** Change only the evidenced type mismatch. Keep the approved UC-004 behavior and current source structure. Do not add behavior, dependencies, sample products, tests, or test cases. Do not read or use any security resource, scope, or finding. After the edit, rerun the affected Docker frontend build and capture its result.
