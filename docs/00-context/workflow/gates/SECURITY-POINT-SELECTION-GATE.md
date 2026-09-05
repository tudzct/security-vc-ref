# Security point selection gate

Run this logical gate before generating a security resource or security coding prompt. Read the researcher decision from a Confirmed unified configuration; never infer or default it.

## Modes

- `researcher_selected`: require at least one valid unique A01–A10 SEC ID and preserve the exact list. Unselected items are excluded by researcher selection.
- `ai_suggested_researcher_confirmed`: before configuration confirmation, score all 50 active SEC records against the immutable UC using `docs/00-context/security/SECURITY-SCOPE-SUGGESTION-BASELINE.json`, persist `docs/02-construction/implementation/<UC-ID>/security-scope-suggestion.json`, and present the recommended and exploratory candidates to the researcher. The researcher may keep, remove or add active SEC IDs; the final exact list in the Confirmed configuration is authoritative.
- `all_catalog`: require all 50 active SEC IDs and totals A01=5, A02=5, A03=5, A04=5, A05=5, A06=5, A07=5, A08=5, A09=5, A10=5, overall=50. Do not omit an item because it appears inapplicable or invent behavior to make it applicable.

The suggestion mode optimizes relevance and evidence availability rather than promising zero `not_evaluable` results. Medium-risk exploratory candidates are allowed when they protect a plausible UC risk. Label uncertainty; do not silently discard useful controls merely because assessment may be incomplete.

Reject IDs outside A01–A10 for new runs, missing researcher identity/time/mode/IDs, duplicates and inconsistent totals. For suggestion mode, also reject a missing proposal artifact, a mismatched UC/catalog/baseline revision, or a proposal created after configuration confirmation. Never aggregate different selection modes as one group unless selection mode is an explicit independent variable.

## Persistent receipt

Create `docs/02-construction/implementation/<UC-ID>/security-scope-activation.json` from `templates/research/security-scope-activation.template.json`. It contains only UC identity, configuration path/checksum, activation timestamp and status. Resolve the mode, SEC IDs, totals, researcher decision and catalog revision directly from the Confirmed configuration; do not duplicate them in the receipt.

Historical `security-point-selection.md` files remain read-only evidence.
