# repair-006: Apply the existing shared Screen Header background and border/padding treatment to the four newly activated caption frames.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: ui/ui_review
- Error fingerprint: new-caption-frame-background
- Evidence: Natural-viewport screenshots show four new Screen Header frames black rather than frozen #404040; current SSIM about 0.01-0.03. Existing CSS lists only the previous three caption IDs. See visual-failure-contact.png and visual-comparison.json.
- Requirement IDs: technical/flow only
- Source before: sha256:bf7b8fe662a00c72e9115cc9303b6acc37a1a466051334f89c687aec8fdbd93d
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:15:10.704+07:00 / 1793132110705
- Timing method: system_timestamp_delta

## Objective

Apply the existing shared Screen Header background and border/padding treatment to the four newly activated caption frames.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
