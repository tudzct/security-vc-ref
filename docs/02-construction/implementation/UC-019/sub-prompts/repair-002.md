# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-019 - Submit a Support Request`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-019-security-coding-prompt.md` (approved)
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-019/sub-prompts/repair-002.md`
- Category / trigger: `FLOW / FLOW_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / unknown / medium / standard`; effective telemetry unavailable.
- Error source: `FLOW REVIEW`
- Error evidence: Live browser inspection of `http://localhost:8080/help` shows the existing `CONTACT US` action navigates to `/faqs#support`, but the adjacent card says `Support submission is unavailable in this UC-018-only build.` despite the approved UC-019 flow being enabled in this build.
- Error fingerprint: `uc019-customer-support-card-still-claims-form-unavailable`
- Expected behavior / unmet requirement IDs: UC-019 requires an in-scope contact action on Customer Support that leads to the support request form; it must not claim submission is unavailable when the form is active.
- Source revision before repair: `sha256:aa6eb3acfbdf85c15f31e81c31b294a3831924c7ee2f8fc2660704a6dd6fbba5`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T16:52:00.846+07:00 / 1796377920846`

## Objective

Update only the stale unavailable placeholder in the Customer Support request card to the approved UC-019 safe copy: `Send a question about this project. Your request will be recorded.` Keep its existing Contact Us navigation to `/faqs#support` and retain the disabled phone card without inventing contact details.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this flow mismatch.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior beyond the approved UC-019 support flow, architecture or unrelated UI.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Verify the Customer Support link and safe copy in the live Docker Compose UI, then rerun the Docker Compose frontend/backend build. Automatic end: `2026-12-04T16:52:54.467+07:00 / 1796377974468`. Resulting source revision: `sha256:e2ca28b2c90b45c0a842aa4750e092958c7a2be3f868aaa525efbe21c90fe922`. The repair evidence was recorded without changing immutable first-pass results.
