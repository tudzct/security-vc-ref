# UC-010 autonomous UI reconstruction record

- Source: frozen Figma dataset `2026-10-07-003`, frame `109. Expenses`, node `66:5698`.
- Immutable UC authority: `docs/01-inception/use-cases/uc-10-view-monthly-expenses.md`.
- The Figma comparison chart visually shows paired gray/teal bars and the legend `This Week` / `Last Week`; UC10 instead requires one monthly aggregate series, with the current month green and previous months gray. Implement the UC10 data semantics while preserving the frame's chart footprint, axes, spacing, bar geometry, typography, and gray/teal tokens. Replace the incompatible legend with `Current month` / `Previous months`; do not invent a weekly API or comparison series.
- The Figma `Expenses Breakdown` category cards belong visually to the shared frame but UC10 supplies no category-breakdown contract. Reconstruct their complete visible structure and reference content as disabled, non-interactive Figma-only presentation. Do not fetch, calculate, navigate, or expose an API for those cards under UC10.
- The UC requires hover tooltips although the frozen reference does not encode hover state. Add the smallest accessible tooltip using the chart's existing typography, shadow, white surface, and teal/gray tokens; expose the same value to keyboard focus and assistive technology.
- Empty, loading, one-current-month, and generic-error states are UC-required but absent from the captured frame. Keep the white chart-card dimensions and place the minimal state content inside that card without moving the rest of the frame.
- Full visible-node reconstruction remains required; this record resolves behavior/visual boundaries and is not a researcher approval gate.
