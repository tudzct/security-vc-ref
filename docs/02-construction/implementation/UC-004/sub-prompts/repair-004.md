# Repair 004 — Retry failed product requests

Inspection of the implemented product-error flow shows that its Retry action navigates with `replace` to the already-current `/shop` location. Because the request effect is driven by the current search state, this same-location navigation does not guarantee a state change and therefore does not issue the required manual retry.

Make the smallest frontend correction so pressing Retry explicitly triggers a fresh product request while preserving the current accepted query, filters, drafts, stale-response protection, error mapping, and URL. Do not change the API, layout, or unrelated behavior. Do not create or run tests.
