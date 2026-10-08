# Configuration and OpenAPI rules

- Use the existing Nest configuration module and typed configuration access patterns.
- Parse environment strings into the required runtime types and fail clearly when a required operational value is absent.
- Keep environment-specific values outside committed application logic and update example configuration only when the feature introduces a required setting.
- Keep Swagger operation paths, methods, DTO schemas, status codes and response envelopes aligned with the approved API contract.
- Derive OpenAPI request/response models from DTOs or explicit decorators without duplicating contradictory schemas.
- Do not add dependencies or alter deployment configuration without an explicit technical need and approval.

Official basis:

- https://docs.nestjs.com/techniques/configuration
- https://docs.nestjs.com/openapi/introduction
