# UC-014 visual reconstruction record

Dataset `2026-10-11-004`, node `416:6052`, frame `110.1. Goals` is checksum-valid. The snapshot contains a frame and one image-filled child; reconstruct the visible artwork as real components. Reference: `resource/figma-design-dataset/2026-10-11-004/nodes/416-6052/`.

Preserve the sidebar, header, Goals heading, savings card, chart, category cards, overlay, rounded white modal, close icon, amount field styling and teal Save action. Use the snapshot's existing hierarchy, spacing, colors and typography.

The captured modal shows Target Amounts and Present Amounts. UC-014 requires title Add a new goal, goal type, conditional category, target amount, start/end dates and Save/Cancel. Add these missing controls within the modal using its existing field style and expand its height only as necessary. Add the UC's Add new goal trigger at the Goals heading and connect the existing empty-state creation trigger. The title and required fields are UC-driven visual inferences.

Keep Present Amounts as a visual-only reference field: it contributes no request field or business behavior. Existing adjustment buttons and other Figma-only controls remain visual-only. Close and Cancel dismiss the creation modal without sending a request. No additional chart/history APIs or navigation are introduced.

This record documents visual inferences and does not require a separate UI approval gate. Record runtime structural coverage and screenshot comparison in the run evidence after generation.

## Runtime reconstruction outcome

Run `UC-014-SOL61-MEDIUM-R03` retains all creation controls. Desktop uses a compact title/type header and one Start Date/End Date row; narrow layouts stack the controls. At 1440×1024 the modal is x=604, y=276, width=488, height=472; the raster reference modal is approximately 392px tall. Three UI correction attempts fixed alignment, input weight, heading-row spacing, currency display and two glyphs. Full-frame unmasked MS-SSIM remains 0.8481810759 against the mandatory 0.90 target. This is an unresolved gate, not a passing visual result. No comparison mask, threshold change, source omission or invented API was used to improve the score. The canonical run JSON retains screenshots, the reproducible comparison script and the blocked repair status; independent assessment has not started.
