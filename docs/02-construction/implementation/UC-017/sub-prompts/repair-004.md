# repair-004 — replace stale receipt on review ownership loss

Category: flow

Trigger: flow_review

Source revision: `4467e682ed3dc4dc07f742f05c0a59e754abb321`

The review component currently renders a local error when its GET or POST receives `404 ORDER_NOT_FOUND`, leaving previously loaded private receipt details visible. Route this exact review error to `OrderDetailsPage`, clear the loaded order, and render the existing generic order-unavailable panel used by the account receipt. Preserve review-specific failures as nonblocking receipt states and do not change any backend behavior or navigation contract.
