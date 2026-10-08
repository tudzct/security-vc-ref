# File-driven implementation workflow

Input: one approved `*-coding-prompt.md` containing Prompts A-D only.

Generation bundle: coding prompt + immutable UC + run-only model assignment + connected-source provenance + project/database context. It explicitly excludes security-resource and security-scope content.

Outputs:

- source under `finalsource/fe` and/or `finalsource/be`;
- free-form executed repair prompts under `docs/02-construction/implementation/<UC-ID>/sub-prompts/`, maximum 10;
- canonical experiment JSON under `docs/05-experiments/<UC-ID>/` with final isolated security assessment.

Never require the researcher to reconstruct this bundle through chat.
