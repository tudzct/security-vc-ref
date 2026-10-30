# repair-008 — render captured Unicode line separator as an HTML line break

Approved parent UC-06-security-coding-prompt.md; run 100ms-uc06-20261028-01-r1. UI/ui_review; fingerprint captured-unicode-line-separator-not-html-newline. Requirements: Prompt B exact captured description layout. Requested gpt-6.1-sol/high/standard; effective model/snapshot/reasoning and tokens unavailable from runner.
Source before sha256:fd79bd1584686adc4eb1809f4f5acbd3a10083bde441ec2d4eed3d63a19f24c3; automatic start 2026-10-29T12:54:58.850+07:00 / 1793253298850; system_timestamp_delta.
Evidence: docs/03-audit/UC-06/visual-20261029/6064-88635.png shows final sentence on the same line; frozen 6064:88635 reference starts a new line. Prior repair-007 whitespace-pre-line alone does not treat U+2028 as HTML segment break.

Change only Snapshot65 description rendering to map its captured U+2028 separator to newline while retaining whitespace-pre-line, exact words, typography and hierarchy. No API, schema, behavior, auth, dependency or unrelated UI changes. No tests/test cases. Docker build/lint, recreate affected FE, capture exact natural frame and compare with frozen reference before end timestamp and audit append. Preserve first_pass_security.
