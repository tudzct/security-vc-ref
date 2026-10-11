# UC-014 UI Reconstruction Record

## Evidence

- Immutable behavior source: `docs/01-inception/use-cases/uc-14-create-new-goal.md`
- Mapping authority: `docs/00-context/FIGMA-LINK-REVIEW.md`
- Frozen dataset: `2026-10-07-003`
- Frame/node: `110.1. Goals` / `416:6052`
- Snapshot: `resource/figma-design-dataset/2026-10-07-003/nodes/416-6052`
- Dataset integrity: checksum-valid

## Observed mismatch

The frozen frame shows the Goals page dimmed behind a centered white modal. The modal contains a close icon, `Target Amounts`, `Present Amounts`, and a teal `Save` button. It visually represents adjustment behavior and does not contain all controls required by immutable UC-014 for creating a goal.

UC-014 requires `Add a new goal`, goal type selection (`Overall Savings` or `Expense Limit`), conditional category selection, target amount, start date, end date, `Save`, and `Cancel`.

## Autonomous reconstruction decision

Implement `CreateGoalModal` as the smallest UC-complete extension of the frozen modal:

- Preserve the full dimmed Goals-page background, centered white modal, rounded corners, close icon, typography, neutral input styling, teal primary button, spacing rhythm, and `1440 × 1024` reference viewport.
- Replace the adjustment-specific field set with the UC-required create-form fields.
- Keep `Goal Type` visible first; show `Category` only when `Expense Limit` is selected.
- Keep `Target Amount`, `Start Date`, and `End Date` in the same single-column modal hierarchy, expanding modal height only as needed.
- Retain the teal `Save` action and add a visually secondary `Cancel` action using the same border, radius, spacing, and focus treatment.
- Render field errors directly below their fields without moving unrelated page content.
- Disable `Save` and show a spinner within the primary action while submitting.
- Do not make Figma-only background controls functional through UC-014 and do not invent navigation or additional APIs.

This record is traceability for a visual inference, not a researcher approval gate. Immutable UC-014 controls behavior; the frozen frame controls visual tokens and surrounding composition.
