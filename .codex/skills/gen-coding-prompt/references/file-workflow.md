# File-driven prompt workflow

Input: one readable use-case Markdown file.

Outputs:

- optional non-gating `docs/02-construction/implementation/<UC-ID>/ui-mapping-decision.md` autonomous reconstruction record for Figma-backed UCs
- `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`
- `docs/02-construction/security-resources/<UC-ID>-security.md`
- `docs/02-construction/coding-prompts/<UC-ID>-security-coding-prompt.md`

The prompt artifact must carry enough provenance for `$gen-source-code` to locate the original use case, exact frozen Figma dataset, optional autonomous UI reconstruction record, security-point selection decision and security resource without chat history. Never depend on conversation-only requirements.
