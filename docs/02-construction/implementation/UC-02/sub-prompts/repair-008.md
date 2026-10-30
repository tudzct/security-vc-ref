# repair-008: Represent the QR scan frame inside stroke without consuming its 280px crop coordinate area, preserving captured image percentages.

- UC/run: UC-02 / 100ms-uc02-restart-20261028-01-r1
- Parent: docs/02-construction/coding-prompts/UC-02-security-coding-prompt.md
- Category/trigger: ui/ui_review
- Error fingerprint: figma-inside-stroke-crop-box
- Evidence: Frame6012:46477 SSIM 0.82075 after image decoding; CSS border4 consumes 8px of inner width/height (272px), whereas frozen image percentages address the full 280px frame. Runtime crop is offset/scaled from frozen export.
- Requirement IDs: technical/flow only
- Source before: sha256:d12dcc70278997d77a4bdf998c921c0c5eadc9c11caf46b06dffa788b8c7c61a
- Model: gpt-6.1-sol / medium / standard; effective model/snapshot/tokens unavailable from this tool interface.
- Automatic start: 2026-10-28T03:17:06.997+07:00 / 1793132226997
- Timing method: system_timestamp_delta

## Objective

Represent the QR scan frame inside stroke without consuming its 280px crop coordinate area, preserving captured image percentages.

## Boundaries

Fix only this evidenced defect under finalsource/. Preserve approved UC/API/schema/authorization, current SR list, initial first-pass source/audit and unrelated researcher changes. No new dependencies, unrelated refactors, functional tests or test cases. Re-run only the exposing permitted check and the smallest relevant non-test checks. Record completion and dedicated end timestamp before appending the repair audit. If a decision changes the approved contract, stop for the researcher.
