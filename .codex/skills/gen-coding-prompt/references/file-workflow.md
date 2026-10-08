# File-driven coding-prompt workflow

Input: one readable immutable use-case Markdown file plus a Confirmed experiment configuration.

Outputs:

- compact security-scope activation receipt;
- independent `docs/02-construction/security-resources/<UC-ID>-security.json` for post-generation metrics only;
- conditional UI reconstruction record when needed;
- `docs/02-construction/coding-prompts/<UC-ID>-coding-prompt.md` containing Prompts A-D only.

The resource-write phase passes only completion status/path/checksum to prompt composition. The coding prompt must carry enough functional/design provenance for `$gen-source-code` without exposing or reading the security resource or frozen SR selection. Never depend on conversation-only requirements.
