# repair-009 — export the public review response type

Category: technical

Trigger: compile

Source revision: `92f3f23005b51b7545e5ebf2a21c4b986ee08b4e`

Docker backend compilation reports TS4053 for `getReview` and `submitReview` because their exported controller declarations reference the non-exported `ReviewView` interface inferred from `OrderReviewService`. Export that response interface from its owning service module so Nest's declaration build can name the public return type. Do not change response fields, controller behavior or runtime logic. Rebuild the backend image to verify both TS4053 errors are resolved.
