# UC-06 repair-003 — opacity and mask utilities

Parent: docs/02-construction/coding-prompts/UC-06-security-coding-prompt.md (Approved)
Run: 100ms-uc06-20261028-01-r1; category ui; trigger ui_review
Fingerprint: figma-opacity-mask-utilities-not-emitted
Before: sha256:04137048a63c9e954f0df2e8a5dde1b5913b30ade374635a1b0d9e0723f4a301
Start: 2026-10-28T20:11:58.028+07:00 / 1793193118028; system_timestamp_delta
Requested model: gpt-6.1-sol high standard; effective/token telemetry unavailable.

Evidence: initial visual-comparison.json shows dialogs nearly fully black and mobile chat/input faded incorrectly. Snapshot13 ScrimDesktop uses opacity-48 (not emitted by Tailwind3); Snapshot122 mask-position/size/clip classes are unsupported. Repair002 restored grid/rotation but measured mobile SSIM still0.8873, below0.90.

Convert only unsupported opacity/mask/text-shadow CSS utilities in activated captured components to equivalent Tailwind3 arbitrary property syntax. Keep alpha values, mask assets/positions/sizes and geometry exact. No background-color change, behavior/API/schema change or tests. Rebuild frontend and inspect representative dialog/mobile screenshots. Append separate repair telemetry and preserve frozen first-pass audit.
