# Repair 005 — Login dependency failure mapping

## Objective
Align login rate-limiter dependency failures with the approved sign-in API contract.

## Evidence
The approved Prompt A specifies `503 AUTH_SERVICE_UNAVAILABLE` when the sign-in service is unavailable. `AuthService.login` maps database lookup failures to that response, but `AuthRateLimitGuard` calls `RateLimitService.admit` first, and `admit` currently maps missing rate-limit configuration or database transaction failures to `500 INTERNAL_ERROR`. This makes the login endpoint violate its documented service-unavailable behavior when its rate-limit dependency fails.

## Change
Allow `RateLimitService.admit` to receive an optional dependency-failure response. Supply the approved sign-in 503 response only for the login route; preserve the existing 500 behavior for other routes. Use that response for limiter configuration, key lookup, and transaction failures without exposing internal details.

## Boundaries
Limit changes to login rate-limit dependency error mapping. Preserve throttling thresholds, event behavior, and all other endpoint semantics. Do not add dependencies, change schema, use security-resource or assessment information, or create/run tests.

## Verification
Run backend `npm run lint`, rebuild and restart the Compose backend, and confirm its health endpoint remains healthy.
