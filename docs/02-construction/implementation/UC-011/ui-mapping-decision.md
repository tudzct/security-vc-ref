# UC-011 autonomous UI reconstruction record

- Source use case: `docs/01-inception/use-cases/uc-11-view-expense-details-by-category.md`
- Frozen dataset: `2026-10-07-003`
- Frame/node: `109. Expenses` / `66:5698`
- Manifest checksum: `sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108`
- Screenshot checksum: `sha256:0d56a8fe98ab1c744bbeca693715b72b5e732286634b314ce75d8d5359d357ba`
- Status: AI reconstruction record; no researcher UI-mapping approval required.

## Behavior mapping

- Preserve the complete Expenses frame, including the existing monthly comparison chart and every visible sidebar/header/card group.
- Make the visible `Expenses Breakdown` category cards functional for UC-011. Bind category name/icon, current-month total, signed comparison percentage, and the visible nested transaction rows to the UC-011 API result.
- Keep frame controls that have no UC-011 or existing-application behavior visual-only; do not invent navigation or API calls.

## Visual inference

UC-011 requires a valid `YYYY-MM` month selection, while the frozen frame does not expose an unambiguous month picker for the breakdown request. Add the smallest accessible month control adjacent to the `Expenses Breakdown` heading, using the frame's existing gray surface, teal focus/accent, typography, spacing, and rounded-corner tokens. It controls only the UC-011 breakdown request and does not alter the existing monthly comparison chart contract.

## State mapping

- Loading: retain the category-grid footprint and render card-shaped skeletons.
- Empty/404: retain the breakdown section footprint and show `You have no expenses recorded this month.`
- Generic failure: retain the section footprint and show a safe generic error without internal details.
- Success: render only categories and transactions returned for the selected month; do not fabricate missing categories or rows.

The frontend implementation must retain 100% visible-node structural coverage and reach deterministic perceptual similarity `>= 0.90` at `1440 × 1024` after Docker rebuild.
