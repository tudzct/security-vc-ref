# Bug-fixing Sub-prompt

## Run context

- UC `UC-003`; `repair-008`; `security / security_review`
- Parent: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model: `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence: `SMTP_FROM` reaches SMTP commands/headers without CR/LF rejection
- Fingerprint: `SR-UC-003-A05-04:smtp-from-crlf-configuration`
- Requirement: `SR-UC-003-A05-04`
- Source before: `sha256:4a475baaa0d8fbbb0f527d55d8e742593dab18639e9a1e1954a8b20b2562d5ab`
- Start: `2026-10-20T08:30:14.969+07:00` / `1792459814970`

## Objective

Reject line-breaking or non-mailbox `SMTP_FROM` values before the SMTP service can start.

## Boundaries

Do not change email flow, public API, schema, authorization, delivery copy, dependencies, or tests. Rerun backend lint/build, update only the current SR assessment, and preserve first-pass evidence.
