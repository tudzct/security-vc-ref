# UC-008 bug-fixing sub-prompt — repair-003

## Run context

- Use case: UC-008 - Delete bank account
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md`
- Repair iteration: 3
- Category / trigger: ui / ui_review
- Repair model requested: `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Error evidence: while deletion is loading, both modal buttons are disabled; the current Tab handler sees no enabled buttons and returns, permitting keyboard focus to escape the modal.
- Error fingerprint: `UC008-UI-loading-focus-trap-empty-controls`
- Expected behavior: Prompt B accessible modal focus containment; no SR ID directly repaired.
- Source revision before repair: `sha256:f94ecde7810efe54552ca3b0380546d400569e48a1c52a8200c843e9b5caa909`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-08T13:10:27.153+07:00` / `1791439827153`

## Objective

Keep keyboard focus inside the dialog while loading disables all buttons. Make the dialog programmatically focusable, focus it during loading, and prevent Tab from escaping when no enabled modal controls remain.

## Mandatory boundaries

Change only modal focus handling and accessibility attributes. Preserve API calls, states, button-disable behavior, messages, layout, business flow, authorization, and all security controls. Do not add dependencies, tests, or new interactions.
