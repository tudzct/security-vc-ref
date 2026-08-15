# File-driven prompt workflow

Input: one readable use-case Markdown file.

Outputs:

- `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`
- `docs/02-construction/security-resources/<UC-ID>-security.md`
- `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json`
- `docs/02-construction/implementation/<UC-ID>/sr-tool-support-approval.md`
- `docs/02-construction/coding-prompts/<UC-ID>-security-coding-prompt.md`

The prompt artifact must carry enough provenance for `$gen-source-code` to locate the original use case, security-point selection decision and security resource without chat history. Never depend on conversation-only requirements.
