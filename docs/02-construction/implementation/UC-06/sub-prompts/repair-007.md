# repair-007 — preserve captured description line separator

Approved parent UC-06 prompt. UI / ui_review. Fingerprint captured-unicode-line-separator-collapsed.
Source before sha256:62ee5c17dd42402d899b7c16b04061853e1851a9c5974767b720bd9d03dc320e; start 2026-10-28T21:04:14.491+07:00 / 1793196254491; system_timestamp_delta.
Requested gpt-6.1-sol high standard; effective telemetry unavailable.
Evidence visual-comparison-resumed.json:6064:88635 SSIM0.817. Snapshot65 contains U+2028 line separator in source description; normal HTML whitespace collapses it, placing final sentence on wrong line. Preserve source text with whitespace-pre-line on its description only. No behavior/API/schema/dependency changes or tests. Docker rebuild and exact screenshot comparison; append independent timed repair.
