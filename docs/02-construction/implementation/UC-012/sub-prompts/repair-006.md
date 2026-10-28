# Bug-fixing Sub-prompt — repair-006

- Use case/run: `UC-012` / `RUN-UC012-012`
- Category / trigger: `technical / compile`
- Evidence: Docker backend build reports five TS2345 errors because the fixed `SecurityEvent` union omits the new `PASSWORD_CHANGE` event used by UC-12.
- Fingerprint: `TS2345-SECURITY-EVENT-PASSWORD-CHANGE-UNION`
- Source before: `sha256:d72bfc7c883c5a4d42bc328eff45e1ab12a45abb37e2561da66d7e3ab3665c7a`
- Start: `2026-10-28T00:58:56.579+07:00` / `1793123936580`

Extend only the bounded event-name union so existing fixed, secret-free UC-12 log calls type-check. Do not loosen the logger to arbitrary strings and do not create tests or test cases.
