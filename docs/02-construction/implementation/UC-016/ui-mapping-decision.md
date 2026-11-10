# UC-016 UI Mapping Decision

- Status: Confirmed for implementation
- Figma dataset: `clicon-v1-2026-09-21`
- Source node: `478:12692` (`29_Dasboard_Order Detail`)
- Dataset authority: `docs/00-context/FIGMA-LINK-REVIEW.md`
- Frozen screenshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/478-12692/screenshot.png`

## Verified account-detail mapping

- Preserve the full Clicon header, category navigation, breadcrumb and footer already implemented by `CliconAuthLayout`.
- Use the existing account sidebar with Order History active.
- Render the detail surface as a bordered card with a back arrow, order title and disabled `Leave a Rating` action.
- Render the yellow order-summary band with order number, placed date, quantity summary and final total.
- Render four fulfillment milestones in order: Order Placed, Packaging, On The Road and Delivered. Completed/current progress uses orange and future progress uses the light neutral treatment.
- Render activity newest-first while retaining the saved message and timestamp.
- Render the purchased-item table with Product, Price, Quantity and Sub-Total columns. Product names are receipt text, not catalog links.
- Render Billing Address, Shipping Address and Order Notes in the bottom three-column section.
- Reuse Public Sans, orange progress, blue monetary emphasis, light borders and the existing responsive shell conventions.

## Required project supplements

- Add a compact saved subtotal/discount/shipping/tax breakdown; do not recalculate from current catalog data.
- Guest route `/orders/:orderId` uses the public Clicon shell without the account sidebar and returns to `/shop`.
- Loading clears prior receipt content. Error states never retain content from a previous order.
- `This order is not available.` is the only inaccessible/missing-order message. Account 401 redirects to `/sign-in`; other failures provide a current-order retry.
- Missing item image uses an inert placeholder. Missing category is omitted. Null notes display `No order notes.`
- Both address columns show the single saved checkout contact under the label `Order contact`.
- `Leave a Rating` remains disabled with the explanation that ratings are available through the separate review feature.

## Autonomous implementation checklist

- [ ] Account and guest routes render the correct shell and back destination.
- [ ] Route changes abort/ignore stale requests and clear the previous receipt.
- [ ] Summary quantity is the sum of item quantities; the product heading uses distinct line count.
- [ ] Saved item order and options are retained and rendered as text.
- [ ] Saved totals satisfy the API arithmetic and are presented without client-side pricing inference.
- [ ] Milestone and activity chronology match the coherent UC-008 snapshot.
- [ ] Optional category/image and null notes have explicit safe fallbacks.
- [ ] Existing UC-15 View Details and UC-07 View Order controls point to the implemented routes.
- [ ] Responsive layout remains readable without introducing a different design system.

## Decision boundary

This record does not change the immutable UC or Figma dataset. It records only the implementation mapping and the UC-declared supplements that are not present in the frozen account desktop frame.
