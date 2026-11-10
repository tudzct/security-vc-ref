# Bug-fixing Sub-prompt — repair-007

- Use case/run: `UC-012` / `RUN-UC012-012`
- Category / trigger: `technical / lint`
- Evidence: Dockerized backend lint reports `@typescript-eslint/only-throw-error` at the UC-12 transaction outcome boundary because the inferred union does not prove the returned error is throwable.
- Fingerprint: `ESLINT-ONLY-THROW-ERROR-CHANGE-PASSWORD-OUTCOME`
- Source before: `sha256:7210928e46861f46c3670167aad65cf13693c0c1c15fbff74596652417c63fa3`
- Start: `2026-10-28T01:02:54.112+07:00` / `1793124174112`

Narrow the transaction outcome error to a real `Error` before throwing it and fail closed with the existing safe unavailable response if the value is not throwable. Do not change public behavior, loosen lint rules, modify unrelated historical code, or create tests or test cases.
