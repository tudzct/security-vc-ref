# Vibe Security agent contract

Work only inside this repository unless the user expands scope. Read `PROJECT_CONTEXT.md` and `docs/00-context/CONNECTED-SOURCES.md` before planning or editing. Use the installed Figma plugin for Figma sources and Google Drive plugin for Google Sheets sources; never scrape or guess connected content.

For each feature, follow `docs/00-context/FILE-DRIVEN-WORKFLOW.md`. `$gen-coding-prompt <use-case-path>` internally creates the security resource and persistent security-coding-prompt. Only after that artifact is approved may `$gen-source-code <prompt-path>` implement into `finalsource/`, invoke affected FE/BE skills and run `$audit-generation-metrics`. Do not ask users to paste file contents into chat. Do not create or run tests or test cases.

Never claim a control from prompt text alone: require inspectable code/build/runtime evidence. Never place secrets, access tokens, full account numbers, passwords, or sensitive payloads in source, fixtures, logs, prompts, or reports. Backend authorization is authoritative; frontend route guards are only UX controls. Stop for human approval when ambiguity changes authorization, data ownership, a public API, schema, destructive migration, or accepted residual risk.
