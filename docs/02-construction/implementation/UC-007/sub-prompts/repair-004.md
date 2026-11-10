# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-007 - Checkout and Place Order`
- Repair ID: `repair-004`
- Category / trigger: `ui / ui_review`
- Model: requested `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Evidence: at the frozen 1920 x 1288 success viewport, deterministic downsampled normalized-MAE similarity was `0.798475`; the implementation footer began about 264 px below the frozen Figma reference because the success main region was too tall.
- Error fingerprint: `ui:success-viewport:footer-vertical-displacement`
- Source revision before: `b51edacf249513188a7dd0c69a8e452ba9268215b0de4dc303fa8007ae65c507`
- Start: `2026-10-26T10:08:15.280+07:00 / 1792984095281`

## Objective

Match the frozen success-screen vertical composition at 1920 x 1288 while preserving the required order confirmation, order number, amount due, guest continuation action, unavailable-order-details state, shared header, breadcrumb and footer.

## Bounded correction

Change only the success-screen CSS: shorten the main region, use the outlined success icon treatment, and compact the order-details block so the footer aligns with the frozen reference.

## Non-goals

Do not change APIs, order placement, ownership, payment behavior, schema, shared layout, checkout form, security controls, or tests.
