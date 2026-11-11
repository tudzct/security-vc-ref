# Repair 005 — Exclude query text from error paths

A live invalid-range request returns the correct HTTP 400 safe message but its centralized error envelope sets `path` from `request.url`, producing `/api/v1/products?minPrice=500&maxPrice=100`. The approved contract requires the endpoint pathname without query text.

Make the smallest backend correction in the centralized exception filter so every safe error envelope reports only the request pathname and never reflects query parameters. Preserve all statuses, messages, error metadata, and success behavior. Rebuild in Docker and re-run the evidenced invalid request. Do not create or run tests.
