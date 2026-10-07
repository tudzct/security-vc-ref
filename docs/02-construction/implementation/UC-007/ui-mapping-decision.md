# UC-007 UI reconstruction record

- Status: AI reconstruction record; no researcher UI approval gate
- Mapping authority: `docs/00-context/FIGMA-LINK-REVIEW.md`
- Design status: `NOT_APPLICABLE`
- Source behavior: `docs/01-inception/use-cases/uc-07-edit-account-information.md`

UC-007 has no frozen Figma frame. Implement the smallest account-edit experience that reuses the existing application shell and the field, label, spacing, typography, focus, validation, button, responsive and accessibility conventions already present in the account feature.

The existing account list supplies the selected owner's safe account metadata to a local Account Details state. The details state exposes an Edit action and does not create a new GET API. The edit form contains Bank, Account Type, Branch, replacement Full Account Number, and Current Balance, followed by Cancel and Save Changes. The replacement-number input starts empty and displays the existing last four digits only as context; empty preserves the stored number. Cancel returns to local details without a request. Save uses the UC-defined loading, field-error, toast, state-update and close behavior.

Do not invent additional account fields, navigation destinations, bank-verification steps, or full-account-number read-back. Because no frozen visual reference applies, visual audit records convention reuse and required-control coverage rather than a Figma perceptual-similarity score.
