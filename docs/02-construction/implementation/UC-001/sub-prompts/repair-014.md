## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-014`
- Category / trigger: `ui / ui_review`
- Error evidence: deterministic 1920×1708 grayscale SSIM for Sign Up is `0.894936`, below the required `0.90`; visual comparison isolates card vertical offset, width, padding, and missing separator structure.
- Error fingerprint: `UC001:signup-ssim-below-0.90-geometry`
- Expected behavior: Prompt B similarity target `>= 0.90`.
- Source revision before repair: `sha256:46f1d0a20dc95b8e3bdcc091b22481f45463f0f02cd52ee50efc50ea54f9a26a`
- Automatic start: `2026-09-22T13:47:19.545+07:00` / `1790059639545`

## Objective

Correct only the measured Sign Up card geometry and visible separator/icon details, then rebuild and repeat the same measurement.

## Boundaries

Preserve all UC behavior and recovery logic. Do not add dependencies, APIs, tests, or test cases.
