# Bug-fixing Sub-prompt — repair-004

- Use case/run: `UC-012` / `RUN-UC012-012`
- Category / trigger: `technical / compile`
- Evidence: Docker backend build reports TS2339 because `SessionAuthService` exposes `resolveCustomerId`, not `requireCustomerId`.
- Fingerprint: `TS2339-CHANGE-PASSWORD-GUARD-SESSION-METHOD`
- Source before: `sha256:6fb3b494c526396831b4f2660754391f4ece9a1d9886d8f5b14262bdc8c385e8`
- Start: `2026-10-28T00:57:41.224+07:00` / `1793123861225`

Fix only the evidenced method-name mismatch. Preserve the endpoint-specific 401 mapping, authentication boundary and all unrelated source. Do not create tests or test cases.
