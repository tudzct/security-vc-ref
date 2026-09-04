# File-driven prompt workflow

Input: one readable use-case Markdown file.

Outputs:

- conditional detailed UI mapping only for inference, mismatch, omission dispute or reviewer request
- `docs/02-construction/implementation/<UC-ID>/security-scope-activation.json`
- `docs/02-construction/security-resources/<UC-ID>-security.json`
- `docs/02-construction/coding-prompts/<UC-ID>-security-coding-prompt.md`

The prompt artifact must carry enough provenance for `$gen-source-code` to locate the original use case, exact frozen Figma dataset, optional autonomous UI reconstruction record, security-point selection decision and security resource without chat history. Never depend on conversation-only requirements.

The prompt frontmatter is also the canonical record for security-coding-prompt generation time. Capture the automatic start only after all inputs and gates needed to generate the Draft are available. Capture the automatic end immediately after the complete Draft is persisted and before it is presented for researcher confirmation. Retain timezone-qualified ISO-8601 and Unix epoch-millisecond endpoints and derive seconds by epoch subtraction. Exclude all researcher review/approval time and all waiting before the inputs-ready boundary.
