# UC-009 Figma reconstruction record

Status: AI reconstruction record; no researcher approval gate.

## Frozen evidence

- Dataset: `resource/figma-design-dataset/2026-10-07-003`
- Frame/node: `106. Account Details` / `416:7878`
- Natural viewport: `1440 × 1024`
- Manifest SHA-256: `e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108`
- Screenshot SHA-256: `67b0609c395380e016e2cc021730d4dfcc421b98602df5c57b41d134f525dccf`
- Export SHA-256: `a33b61d5e7e42db5574c436a413148169135d32c48762756e9593473aa296b43`
- Capture status: complete; raw images and SVG assets are not truncated.

The captured design context exposes the frame as a flattened image rather than a full component tree. The following structure is therefore inferred directly from the checksum-valid screenshot/export and must be verified by runtime screenshot comparison.

## Visible hierarchy and layout

1. A fixed dark left sidebar, 280 px wide, containing the FINEbank.IO wordmark; Overview, Balances, Transactions, Bills, Expenses, Goals, and Settings navigation rows; a Logout row; divider; and profile row. Balances is the teal active item.
2. A light-gray main surface (`#F4F5F7`) with a top utility row: date at left, notification icon, and rounded search field at right.
3. Heading `Account Details` above a large white rounded information card.
4. The information card uses a three-column first row (Bank Name, Account Type, Balance), a second row (Branch Name, Account Number), then `Edit Details` and `Remove` controls. The account number remains masked and exposes only the last four digits under the researcher-confirmed policy.
5. Heading `Transactions History` above a white rounded table card with columns Date, Status, Transaction Type, Receipt, and Amount; four visible sample-row positions; and a centered teal `Load More` control.
6. Use the frame's wide spacing, subtle card shadows, gray labels, dark value text, teal `#299D91` accent, rounded 4 px controls, and responsive degradation consistent with the existing account pages.

## UC behavior boundary

- Functional for UC-009: selecting an account from the balances list, loading account details plus at most five recent transactions, loading/skeleton state, 404 redirect to the account list, 403 safe error, generic safe error, and the empty-transactions message.
- The Figma table lacks the UC-required Description column. Add the smallest token-consistent `Description` column while retaining Date, Status, Transaction Type, Receipt, and Amount; this is the required visual inference.
- `Edit Details`, `Remove`, `Load More`, sidebar destinations, search, notification, logout, and profile controls remain visually present. Reuse already-existing behavior only where the current application already provides it; do not invent a new route, API, pagination contract, or action for UC-009.
- The screenshot contains four rows, while the UC API returns up to five most recent transactions. Render the returned list up to five rows without fabricating records.
- When there are no transactions, retain the card/table footprint and show `No transactions have been recorded for this account.`
- Do not display or return a full account number. Render a masked representation ending in `account_number_last_4`.

## Required visual verification

Rebuild the current frontend Docker image and compare the authenticated UC-009 success state at 1440 × 1024 against the frozen screenshot. Require 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90`; retain only screenshots referenced by canonical run evidence or a repair.
