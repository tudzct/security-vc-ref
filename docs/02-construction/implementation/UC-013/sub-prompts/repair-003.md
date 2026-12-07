Category: technical
Trigger: lint

Evidence: The first-pass `npm run lint` in `finalsource/fe` reports a new `react-hooks/exhaustive-deps` warning at `src/components/account/SavedAddressesSection.tsx:69`: the initial-load effect calls `load` but omits it from the dependency array. The same lint run reports pre-existing findings in `OrderTrackingContext.tsx` and `TrackOrderPage.tsx`; those are outside this repair.

Objective: Resolve the new hook dependency warning with the smallest coherent change, preserving initial address/options loading and reload behavior.

Boundaries: Limit source edits to `finalsource/fe/src/components/account/SavedAddressesSection.tsx`. Do not inspect configuration/workflow-state/security-resource inputs, create or run tests, or perform security assessment. Rerun only the relevant frontend lint evidence.
