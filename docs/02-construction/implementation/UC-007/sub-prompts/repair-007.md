# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-007 - Checkout and Place Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: `7`
- Repair ID and sub-prompt path: `repair-007 / docs/02-construction/implementation/UC-007/sub-prompts/repair-007.md`
- Category / trigger: `UI / UI_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / unavailable / medium / standard`
- Error source: `UI REVIEW`
- Error evidence: At a 390x844 viewport, the runtime checkout screenshot showed the shared header's welcome/social/control groups wrapping over one another and the middle bar clipping its search/cart controls. Reproduction is the current Docker Compose runtime at `http://localhost:8080/checkout`; the screenshot was captured through CUA before this repair.
- Error fingerprint: `ui:app-shell-header-overflow-at-390px`
- Expected behavior / unmet requirement IDs: `Prompt B responsive reflow; no SR is directly repaired`
- Source revision before repair: `sha256:20b88a5e1cb1829a2decedf3ccba03aaa6814ebf6bf689a999726ad5eccc8810`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T03:51:15.482+07:00 / 1796244675483`

## Objective

Correct the narrow-viewport overflow in the shared top and middle header bars while preserving the desktop layout and all checkout/cart behavior.

## Mandatory boundaries

- Keep the change limited to responsive Tailwind layout in `finalsource/fe/src/components/layout/AppShell.tsx`.
- Do not change routes, checkout/cart behavior, API, schema, payment options, authorization, or shared data.
- Do not change the approved UC or frozen Figma dataset.
- Do not create or run tests/test cases.

## Expected verification

Run the existing frontend lint and Docker Compose frontend build, then re-open `/checkout` at the observed 390px viewport and verify the shared header no longer overlaps or clips its controls. Also recheck the frozen desktop composition at the 1920x2136 reference viewport.
