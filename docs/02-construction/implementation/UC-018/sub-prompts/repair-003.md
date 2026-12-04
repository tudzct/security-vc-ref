# Bug-fixing Sub-prompt

## Run context

- Use case: UC-018 - Find Help and Read Frequently Asked Questions
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-018-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-018/sub-prompts/repair-003.md`
- Category / trigger: UI / UI_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective ID/snapshot unknown (runner telemetry unavailable)
- Error source: visual inspection of the Help Center contact cards against frozen node `447:9904`
- Error evidence: runtime displayed Unicode glyphs `☎` and `◌` instead of the frozen PhoneCall and ChatCircleDots SVG assets; the corresponding local Figma assets are `8e1d6.svg` and `299bb.svg`.
- Error fingerprint: `help-contact-card-icons-use-placeholder-glyphs`
- Expected behavior / unmet requirement IDs: Figma node `447:9904`; no frozen SR is directly repaired.
- Source revision before repair: `sha256:c4fd6baec63e5692790a5a028b7499998472a66faeecd0a6e4b30ff9382aecde`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T15:46:48.324+07:00 / 1796374008325`

## Objective

Replace only the two placeholder contact-card glyphs with the matching local frozen Figma SVG assets.

## Mandatory boundaries

- Use `finalsource/fe/src/assets/figma/uc018/help/context/8e1d6.svg` for PhoneCall and `299bb.svg` for ChatCircleDots.
- Preserve the help phone-unavailable notice, disabled Call Now button, Send a support request wording, and UC-19 disabled/form routing behavior.
- Do not expose sample contact details or invent a contact service. Do not modify the immutable UC, API, schema, or unrelated components.
- Do not create or run tests or test cases.

## Required completion

Rebuild and inspect the affected frontend UI, capture the automatic end timestamp, then append one UI repair record through `$audit-generation-metrics`.
