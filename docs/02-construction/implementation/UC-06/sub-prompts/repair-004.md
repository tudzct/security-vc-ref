# UC-06 repair-004 — reference surface composition

Parent: docs/02-construction/coding-prompts/UC-06-security-coding-prompt.md (Approved)
Run 100ms-uc06-20261028-01-r1; category ui; trigger ui_review
Fingerprint: transparent-snapshot-reference-background
Before sha256:b87eee0baac429409a17b188e59523802f93cb0c746a40b76ccca736f3812a8b; start 2026-10-28T20:13:35.026+07:00 / 1793193215026; system_timestamp_delta
Requested model gpt-6.1-sol high standard; effective/token telemetry unavailable.

Evidence: visual-comparison.json and visual/6064-88935.png versus frozen screenshot show black reference backdrop instead of captured#404040, with header inset2px too far right. Standalone Outline icons have captured#646464 canvas; PiP instance table has#404040. These are reference composition surfaces, not new application screens.

Add explicit reference-only surface attributes/styles to SnapshotFrame: neutral canvas#404040, standalone Outline icon canvas#646464 and header padding22px inside2px border. Keep full-frame opaque backgrounds and real live pages untouched. Do not use screenshot images as UI. Preserve every rendered node/asset, existing functions and business/schema/API contracts; no tests. Rebuild frontend, rerun lint and compare full reference frontier.
