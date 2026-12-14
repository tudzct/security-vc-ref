# Repair 001 — Unexpected internal error handling

UC-013, RUN-UC013-002. Flow review found that address.service.ts safe() maps every unexpected exception to HTTP 503, including internal programming errors. Preserve 503 for recognizable database connectivity failures and let unexpected faults reach the centralized safe HTTP 500 filter. No API or schema changes. Model requested gpt-6.1-terra high standard. Source before sha256:69abeb25cd015ea358bd732791046194be3fca1c9643c70996a78eb6be9d2104. Evidence: audit checkpoint E4-server-error-distinction. Do not create tests.
