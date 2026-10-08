# UC-008 UI reconstruction record

- Status: AI reconstruction record; no researcher UI approval gate
- Mapping authority: `docs/00-context/FIGMA-LINK-REVIEW.md`
- Design status: `NOT_APPLICABLE`; resolver returned `no-design` with integrity OK
- Source behavior: `docs/01-inception/use-cases/uc-08-delete-account-and-related-transactions.md`

UC-008 has no frozen Figma frame. Implement the smallest deletion-confirmation experience that reuses the existing account-page typography, spacing, focus, button, error, loading, responsive and accessibility conventions. Do not infer a separate screen or navigation destination.

Make the existing Remove action on each account card functional and expose the same action in the local Account Details panel. Either trigger opens one `DeleteAccountModal` for the selected owner account. The modal contains the exact title `Account Deletion Confirmation`, a warning icon, the UC warning text populated with safe bank name and masked last four digits, an inline safe-error region, Cancel, and a destructive red `Confirm Delete` button. Treat the warning as visible emphasis without motion that ignores reduced-motion preferences. Trap focus, label the dialog, return focus to the trigger on close, and support Escape/close as cancel when no deletion is in flight.

Cancel or close performs no API request and leaves the application user on the current account view. During deletion, disable both actions, prevent duplicate submissions, and show a spinner in `Confirm Delete`. Success closes the modal, removes the deleted account from local/global state or refreshes the list, clears a deleted account-details selection, and displays `Account successfully deleted.` Failure keeps the modal open and renders only the backend's safe normalized message above the buttons.

Do not expose full account numbers, invent reauthentication, add soft-delete/undo behavior, navigate to a new route, or introduce another API. Because no frozen visual reference applies, visual audit records required-control coverage and convention reuse rather than a Figma perceptual-similarity score.
