# repair-002 — Recovery page footer vertical alignment

Category: `ui`  
Trigger: `ui_review`  
Affected requirement: Prompt B reference desktop viewport, spacing/dimensions, and perceptual similarity target.

Observed evidence: A deterministic Edge screenshot of `/forgot-password` at the Figma natural viewport 1920×1436 produced RGB SSIM `0.883178`, below the required `0.90`. Row analysis shows the dark footer starts at y=1005 in runtime versus y=964 in the frozen reference. Browser geometry also places the card at y=387 instead of the reference y=392. The header, card dimensions, and footer columns otherwise align closely. The forgot-password section currently uses `pt-[96px] pb-[142px]`; the reset-password section uses `pt-[96px] pb-[114px]`.

Repair objective: Align the recovery content with the frozen desktop reference by setting the two recovery page sections to `pt-[101px] pb-[97px]`, moving the card down 5 px while moving the footer up to its y=964 reference position.

Boundaries and non-goals:

- Change only the two recovery page section spacing classes.
- Preserve all content, card dimensions, header/footer components, responsive behavior, interaction states, routes, APIs, backend, schema, and security-related behavior.
- Rebuild the frontend through Docker Compose, recapture `/forgot-password` at 1920×1436, and recompute the same SSIM metric.
- Do not create or run tests or test cases.
