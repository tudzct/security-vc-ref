# Retired combined security-evaluation templates

The former combined Semgrep/ZAP Docker execution contracts are retired. Use `.codex/skills/prepare-security-tool-input/` for a Desktop receipt, `.codex/skills/guide-zap-desktop-scan/` for ZAP Desktop guidance, and `templates/operations/zap-desktop-scan-session.template.json` for sanitized session metadata.

The evaluator remains SR-blind. Do not recreate a combined input, scanner container, or automatic connection to AI-DLC. Semgrep remains `pending-architecture` until a non-Docker workflow is separately approved.
