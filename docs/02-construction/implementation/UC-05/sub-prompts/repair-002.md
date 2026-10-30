# UC-05 repair-002 — Preserve public origin in media resource redirects

- Parent: docs/02-construction/coding-prompts/UC-05-security-coding-prompt.md (Approved).
- Run: 100ms-uc05-20261028-01-r1; category flow; trigger runtime.
- Error fingerprint: media-resource-location-container-port
- Evidence: docs/03-audit/UC-05/100ms-uc05-20261028-01-r1/media-origin-failure.json. Actual WHIP POST returned201 but Location used localhost:8080 instead of browser localhost:8081; the existing same-origin validator correctly rejected it.
- Before source: sha256:e58536cdea910b2fd9c6a987997491110c89ede4c74b655d576b3f9ccd63a353; start 2026-10-28T18:15:23.107+07:00 / 1793186123108 (system_timestamp_delta).
- Requested model gpt-6.1-sol/high/standard; effective fields/token counts unavailable.
- Affected checkpoints: Prompt C real local WHEP/WHIP integration and UC-05 playback success. No direct frozen-SR repair objective.

## Objective
Make the existing relative /media resource redirect remain relative so the browser resolves it against its real public origin. Use the smallest Nginx configuration correction (absolute_redirect off for the media location). Preserve exact backend paths, token/membership checks, same-origin validator, CA verification and TLS.

## Boundaries and evidence
No new endpoint, public payload field, schema, role, origin allowlist, device behavior or dependency. Do not weaken security to accept the wrong origin. Rebuild/recreate only the frontend proxy image, check Nginx syntax/health and repeat one real media handshake. Retain status/origin only, never bearer headers, SDP, media content or camera screenshots. No tests/test cases. Capture the dedicated end and append audit after permitted verification; preserve first_pass_security.
