# Bug-fixing Sub-prompt — repair-005

- Use case/run: `UC-012` / `RUN-UC012-012`
- Category / trigger: `technical / compile`
- Evidence: Docker backend build reports TS2345 because Express types allow `request.ip` to be undefined while the limiter requires a concrete client-IP subject.
- Fingerprint: `TS2345-CHANGE-PASSWORD-IP-OPTIONAL`
- Source before: `sha256:8b00300f6b36302a38dff599952c05bb5b772611defa7f9ce40bb45f8f6de45d`
- Start: `2026-10-28T00:58:18.095+07:00` / `1793123898095`

Resolve the client IP from the request or socket and fail safely if neither exists. Do not weaken or skip the IP budget. Do not create tests or test cases.
