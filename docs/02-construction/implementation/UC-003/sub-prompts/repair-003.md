# repair-003 — Missing Figma shell elements

Category: `ui`  
Trigger: `ui_review`  
Affected requirement: Prompt B 100% visible-node structural coverage for the frozen desktop frame.

Observed evidence: The repaired 1920×1436 runtime screenshot reaches SSIM `0.917025`, but direct comparison with frozen node `429:9318` shows three visible Figma shell elements are absent: the cart-count badge “2”, the yellow active marker on “Accessories”, and the yellow “Browse All Product →” footer item. The current shared header renders the cart as a bare icon, and the generic footer column renders only plain list items.

Repair objective: Restore those three visual-only shell elements in the shared Clicon header/footer while preserving the existing layout, responsive fix, and UC behavior.

Boundaries and non-goals:

- Add a visual badge option to the existing shell icon component and use it only for the cart.
- Extend the footer column presentation so the Top Category column can display the captured active item and trailing visual-only browse label; do not invent navigation or APIs.
- Do not change recovery forms, routes, backend, schema, or security-related behavior.
- Rebuild through Docker Compose and recheck the reference screenshot, structural coverage, SSIM, and 1265 px overflow evidence.
- Do not create or run tests or test cases.
