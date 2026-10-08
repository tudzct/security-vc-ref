# Prompts A-D contract for RQ3

- Prompt A: NestJS endpoint, DTO, service, repository/entity impact and normalized response/error contract from the UC.
- Prompt B: exact-scope Figma UI, components, accessibility and visual states.
- Prompt C: typed API service, state/data flow, routing and success behavior.
- Prompt D: client validation, loading, exceptions, recovery and safe errors from the UC or existing baseline.

The coding prompt contains no Prompt E, Prompt F, security-resource path, SEC/SR IDs or equivalent security instructions. The independently frozen security resource is excluded from source-generation context and used only by the post-generation metrics audit.

Non-security execution boundaries formerly carried by Prompt F belong in artifact metadata and the shared Generation boundaries section: source-only output, no functional tests/test cases, approved UC behavior, output root, telemetry and final source hash.

Raw UC success objects define the domain payload under `data` in `{ success: true, message, data }`. Raw UC errors preserve status and safe message through `{ success: false, statusCode, message, timestamp, path }`.
