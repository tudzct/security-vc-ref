# UC-005 Repair 004 — Restore the frozen profile portrait

## Run context

- Use case: `UC-005 - View List of Linked Accounts`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: `4`
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-005/sub-prompts/repair-004.md`
- Category / trigger: `UI / UI_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-sol`, effective ID/snapshot unavailable, `low / standard`
- Error source: `UI REVIEW`
- Error evidence: `resource/figma-design-dataset/2026-08-14-002/nodes/66-5320/assets/asset-005.png` is a fully transparent 64×64 capture although the checksum-valid screenshot shows a visible 32×32 portrait at `(28, 909)` through `(60, 941)`; the runtime screenshot therefore omits this visible element.
- Error fingerprint: `figma-avatar/transparent-asset/visible-screenshot-portrait`
- Expected behavior / unmet requirement IDs: `Prompt B full visible-node reconstruction; UI structural coverage must be 100%`
- Source revision before repair: `sha256:37568e1a20305b18235f692113f2a744f1fb58ff9011f1dbe015b89bd4ff87de`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-07T21:50:27.226+07:00 / 1791384627227`

## Researcher decision and provenance

The installed Figma connector repeatedly failed during live discovery/call setup. On 2026-10-07 the researcher explicitly accepted the residual risk of deriving the portrait from the frozen screenshot so UC-005 could be completed. Preserve the original dataset version, create a new immutable dataset version, record the exact crop coordinates and checksum, and do not claim that the derived bitmap is a direct Figma asset export.

## Objective

Restore the one missing visible profile portrait using the exact pixels already present in the checksum-valid frozen screenshot. Update the activated design-dataset reference and use the derived local bitmap in the UC-005 page without changing behavior.

## Mandatory boundaries

- Inspect the current implementation and preserve all business rules, API contracts, schema, authentication, authorization, navigation and unrelated UI.
- Crop only the 32×32 portrait rectangle from the frozen `1440×1024` screenshot; do not generate, retouch or substitute an image.
- Keep dataset `2026-08-14-002` immutable. Store the derived asset and explicit provenance in a new checksum-valid dataset version.
- Change only the copied portrait asset in `finalsource/` after the new dataset is activated.
- Do not create or run tests or test cases.

## Required completion

Validate the new dataset and activation checksums, run FE lint/type-check/build, rebuild the current Docker Compose frontend, capture the natural `1440×1024` runtime state, confirm the portrait is visible, recompute visual evidence, and preserve existing security and flow behavior. Capture the repair end timestamp after evidence collection and before appending the audit. Append one `ui` repair entry, increment only the total sub-prompt count, freeze the final source hash and run `calculate_metrics.py --write` followed by `--check`.
