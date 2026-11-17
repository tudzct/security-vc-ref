# repair-010 — align review field errors with the shared API error type

Category: technical

Trigger: compile

Source revision: `0bd8a8406a56b8313748023da1d9153c9172b27a`

Docker frontend compilation reports TS2322 because `ReviewFieldErrors` is an interface with named optional properties and is not assignable to the shared `ApiError.errors` index-signature type. Define the review field-error map as `Record<string, string[]>`, while retaining the runtime parser's restriction to `rating`, `feedback`, and `orderId`. Do not loosen runtime validation or change UI behavior. Rebuild the frontend image to verify the error is resolved. This is repair 10, so no further repair may be started.
