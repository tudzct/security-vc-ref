## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-013`
- Category / trigger: `ui / ui_review`
- Error evidence: runtime screenshot lacks the Figma header/navigation/breadcrumb/footer and the auth card geometry differs materially from nodes `429:8800`, `429:10404`, and `429:7940`.
- Error fingerprint: `UC001:figma-auth-shell-structural-coverage-miss`
- Expected behavior: Prompt B frozen visual contract, 100% visible-group coverage and similarity target `>= 0.90`.
- Source revision before repair: `sha256:138b765d6eeea3186912d2b1cd3e637ba87b7f54ba3dd8a46bf14c07c07c9f60`
- Automatic start: `2026-09-22T13:38:52.917+07:00` / `1790059132918`

## Objective

Reconstruct the shared Clicon shell, breadcrumb, auth-card geometry, typography/colors, and frozen Sign In destination while preserving UC1 behavior.

## Boundaries

Figma-only navigation remains visual-only. Do not add APIs, authentication behavior, dependencies, tests, or test cases.
