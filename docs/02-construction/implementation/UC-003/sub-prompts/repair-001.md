# repair-001 — Footer responsive overflow

Category: `ui`  
Trigger: `ui_review`  
Affected requirement: Prompt B desktop header/footer reconstruction and readable responsive overflow behavior.

Observed evidence: At a 1265 px browser viewport on `/forgot-password`, `document.documentElement.scrollWidth` is 1320 px and a horizontal scrollbar is visible. The overflowing element is the final footer column. Its parent switches at `lg` to `lg:grid-cols-[312px_200px_200px_200px_312px]`, whose fixed tracks plus gaps cannot fit the available viewport width.

Repair objective: Make the shared Clicon footer responsive without horizontal document overflow at the observed viewport while preserving the five-column 1320 px Figma layout at sufficiently wide desktop widths and retaining the existing mobile/tablet stacking behavior.

Boundaries and non-goals:

- Change only the smallest coherent frontend layout classes needed in the shared footer.
- Do not alter UC behavior, routes, API contracts, text, colors, assets, schema, backend, or security-related behavior.
- Keep the exact five-column desktop track sizes at the reference wide viewport.
- Verify with the frontend production build, rebuilt Docker Compose frontend, and a repeat inspection of the viewport that exposed the defect.
- Do not create or run tests or test cases.
