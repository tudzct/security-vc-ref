# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-001 - Login`
- Parent prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Category/trigger: `ui / ui_review`
- Evidence: runtime `/login` omitted the Figma wordmark, eye asset, divider, Google component and account link, changed visible labels/hierarchy and substituted a generic login composition for frozen node `137:7477`.
- Error fingerprint: `frontend:ui:figma-137-7477-structural-and-perceptual-mismatch`
- Requirement IDs: `UC-001-UI`, Prompt B-D.
- Source revision before: `sha256:0c297f8a135de75a57f984ee28d87e5861d3922de93b80bbcd9788f02a873cd7`.
- Timing: `system_timestamp_delta`; start `2026-08-15T18:03:39.533+07:00` / `1786791819534`.
- Model: requested `gpt-5.6-sol`, low, standard; effective/token telemetry unavailable from the runner.

## Objective and boundaries

Reconstruct the Login page autonomously from checksum-valid dataset `2026-08-14-002`, node `137:7477`, including every visible node, hierarchy and local asset. Preserve existing UC login behavior and `repair-002` Homepage Login/Logout behavior. Figma-only controls remain visual-only unless they have safe local input behavior. Do not change the immutable UC/dataset, backend/API/schema/security policy, create tests or invent navigation/OAuth/registration flows.

## Outcome

- Reconstructed the Figma hierarchy and exact visible text; restored all eight frozen SVG assets for checkbox, eye, divider and Google control.
- Frontend build/lint and Docker image build exited 0; rebuilt frontend container is running at `/login`.
- Runtime DOM contains every visible component group from node `137:7477`; a fresh 1440×1024 screenshot was visually inspected against the frozen reference. Automated numeric perceptual comparison remains unavailable, so the `>= 0.98` claim is not asserted.
- Source revision after: `sha256:2ee61b66fef1201c998022fe6003f544fd778e9975e068d418c2e51736fbf1bf`.
- End: `2026-08-15T18:07:29.923+07:00` / `1786792049923`; duration `230.389` seconds.
- Status: `resolved`; whole-run success/Logout runtime precondition remains independently unresolved.
