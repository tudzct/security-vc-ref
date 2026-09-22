## Run context
- Use case: UC-001 - Register Account and Verify Email
- Repair ID: repair-003
- Category / trigger: TECHNICAL / RUNTIME
- Error fingerprint: TypeORM:DataTypeNotSupported:Object:PendingRegistration.email
- Source revision before repair: 78f13f3849b1debc3027e304b08f7716818365b7
- Start: 2026-09-22T11:54:16.753+07:00 / 1790052856753

## Objective
Declare explicit MySQL varchar types for nullable string properties whose approved schema types are already fixed. Do not change schema semantics, API, behavior, dependencies, or security controls. Do not create tests.
