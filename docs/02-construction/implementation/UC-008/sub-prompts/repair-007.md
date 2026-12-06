# repair-007: distinguish internal failures

UC-008 / RUN-UC008-001; category flow, trigger flow_review; model requested gpt-6.1-terra high standard. Before: sha256:3f1edb6bcebbd99e7e77b60519c8bfdd55e3168ee4eca32b283f930797476fe9.

Evidence: tracking.service.ts catches every non-HTTP exception and returns 503; UC E.3 requires unexpected internal failures to produce the centralized 500 INTERNAL_ERROR response. Keep explicitly unavailable corrupt snapshots and database connectivity failures as safe 503. Allow unexpected errors to reach the global filter. Preserve access control, API contract, schema and UC input; no tests or unrelated changes.
