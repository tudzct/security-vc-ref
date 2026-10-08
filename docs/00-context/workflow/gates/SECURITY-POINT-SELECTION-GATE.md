# Security point selection gate

Run this logical gate before freezing the independent security resource and generating the separate A-D coding prompt. Read the researcher decision from a Confirmed unified configuration; never infer or default it. Never project the selected scope into generation or repair context.

## Modes

- `researcher_selected`: require at least one valid unique SEC ID from the active CWE/MITRE catalog and preserve the exact list. Unselected items are excluded by researcher selection.
- `ai_suggested_researcher_confirmed`: before configuration confirmation, score all 50 active SEC/CWE records against the immutable UC and each record's `static_review_scope` using `docs/00-context/security/SECURITY-SCOPE-SUGGESTION-BASELINE.json`, persist `docs/02-construction/implementation/<UC-ID>/security-scope-suggestion.json`, and present the recommended and exploratory candidates to the researcher. The researcher may keep, remove or add active SEC IDs; the final exact list in the Confirmed configuration is authoritative.
- `all_catalog`: require all 50 active SEC IDs with the catalog allocation A01=7, A02=6, A03=1, A04=6, A05=5, A06=6, A07=5, A08=5, A09=3, A10=6, overall=50. Do not omit an item because it appears inapplicable or invent behavior to make it applicable.

The suggestion mode optimizes relevance and evidence availability rather than promising zero `not_evaluable` results. Mark CWEs whose scoped behavior is absent from the UC as expected `not_applicable` rather than recommending them. Medium-risk exploratory candidates are allowed when they protect a plausible UC risk. Label uncertainty; do not silently discard useful controls merely because assessment may be incomplete.

Reject IDs absent from the active catalog, missing researcher identity/time/mode/IDs, duplicates and inconsistent totals. For suggestion mode, also reject a missing proposal artifact, a mismatched UC/catalog/baseline revision, or a proposal created after configuration confirmation. Never aggregate different selection modes as one group unless selection mode is an explicit independent variable.

## Persistent receipt

Create `docs/02-construction/implementation/<UC-ID>/security-scope-activation.json` from `templates/research/security-scope-activation.template.json`. It contains only UC identity, configuration path/checksum, activation timestamp and status. Resolve the mode, SEC IDs, totals, researcher decision and catalog revision directly from the Confirmed configuration; do not duplicate them in the receipt.

Historical `security-point-selection.md` files remain read-only evidence.
