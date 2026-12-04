# repair-002 — forgot-password support block

**Category:** UI
**Trigger:** ui_review
**Run:** RQ3-UC003-LUNA-MEDIUM-R1
**Source revision before repair:** `sha256:75f389a9207d90ab546f4ffaf6ae4b151d7d32be27f20ebbc1102762b8eb2925`

At `/forgot-password` on the 1920×1436 reference viewport, the runtime card ends after the Sign In and Sign Up links. Frozen Figma node `429:9318` shows a divider and the visible support note, “You may contact Customer Service for help restoring access to your account.” The A-D prompt requires 100% visible-node coverage and says design-only controls remain visual without invented behavior.

Add the missing divider and support note beneath the existing recovery links, matching the frozen screenshot’s spacing, muted text and orange Customer Service emphasis. Keep it static; do not add navigation or an API action. Do not change recovery behavior or other pages. Do not create or run tests. Run frontend lint/build, rebuild Docker Compose, and inspect the Forgot Password card at the 1920×1436 reference viewport.
