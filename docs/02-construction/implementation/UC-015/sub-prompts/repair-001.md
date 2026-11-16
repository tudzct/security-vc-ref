# repair-001 — Correct singular order item label

Observed evidence: the authenticated `/account/orders` runtime view renders a one-item order as `$2,305.00 (1 items)`. This is a visible grammar defect in the order-history table.

Repair the UC-015 React order-history UI so the quantity label is singular only when `itemCount === 1` and plural for all other valid counts. Keep the saved numeric count, amount formatting, table layout, disabled View Details action, API contract, routing, pagination, and all backend behavior unchanged.

Affected contract: approved Prompt B order total/item-count display and Figma design node `478:10910`. Category: UI. Trigger: UI review.

Make the smallest coherent frontend-only change under `finalsource/fe`. Do not add or run tests or test cases. Verify with the frontend production build and the same authenticated runtime row. Do not use security requirements, security findings, scanner output, or security resources.
