# UC-05 repair-006 — Clear an obsolete play error once video is playing

- Run 100ms-uc05-20261028-01-r1; parent Approved UC-05 prompt; category ui; trigger runtime; fingerprint viewer-stale-play-rejection-overlay.
- Before source sha256:84112a3d16ed6094098a70e8224c3a1f4294df9ed074d661f6f11e0b1e4eb83b; automatic start 2026-10-28T19:15:53.260+07:00 / 1793189753260; requested gpt-6.1-sol/high/standard, effective/token telemetry unavailable.
- Evidence: real-media-first-delivery.json and viewer AX state show LIVE,640x360,readyState4,pausedfalse,currentTime14.57,mutedtrue, but the visible stale generic-error/Retry playback overlay remains. An early play promise can reject when a new media attachment supersedes it; the component never clears failed on later playing.

## Objective and boundaries
Ignore only superseded AbortError play promises, and clear the stale failure on the real video playing event. Preserve handling of genuine permission/connection/decode failures, muted start, existing bounded retries/cleanup, role/capability checks and every API/schema/design contract. No artificial success state or media mock. Change only ViewerPlayback.tsx, build/lint FE, rebuild current runtime and verify visible LIVE playback without an error overlay plus the existing unmute/menu behavior. Capture end and append audit; no tests/test cases or first-pass rewrite.
