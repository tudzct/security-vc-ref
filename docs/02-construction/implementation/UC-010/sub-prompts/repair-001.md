# repair-001 — Remove UC-010-specific frontend lint diagnostics

The Docker ESLint run after first-pass generation reports two diagnostics introduced by UC-010 source: `no-irregular-whitespace` on the `ADD TO CARD` control in `ComparePage.tsx`, and `react-refresh/only-export-components` because `ComparisonContext.tsx` exports both the provider component and the `useComparison` hook.

Starting from source revision `sha256:be3b25ee374c45fff822c31b7a2afaffdd96fe7f7dd7a763776a8ae5d7466afc`, make the smallest coherent React/TypeScript correction:

- replace the irregular full-width spacing in the comparison cart button with ordinary JSX spacing while preserving the exact visible label `ADD TO CARD` and cart icon;
- separate the comparison context definition and consumer hook from the provider component so the provider file exports only React components and no lint suppression is needed;
- update only UC-010 imports required by that separation;
- preserve all approved comparison behavior, API contracts, layout, accessibility labels and state transitions;
- do not alter unrelated baseline lint findings, dependencies, schema, public API or any non-UC-010 feature;
- do not create or run tests/test cases.

Rebuild the frontend and rerun ESLint only against the UC-010 frontend files to verify these diagnostics are gone.
