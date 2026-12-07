Category: technical
Trigger: compile

Evidence: `npm run build` in `finalsource/fe` fails with TS18046 at `src/api/saved-address.ts:29` and `:42`: `value.revision` and `data.revision` are `unknown` when compared numerically after `Number.isInteger`.

Objective: Make the two response validators narrow each revision to a numeric safe integer before range comparisons, so the existing saved-address API module type-checks under the project's strict TypeScript settings. Preserve the current request/response contract and all other behavior.

Boundaries: Edit only the minimal lines needed in `finalsource/fe/src/api/saved-address.ts`. Do not change API semantics, inspect configuration/workflow-state/security-resource inputs, create or run tests, run build/lint/Docker, or perform security assessment in this repair turn.
