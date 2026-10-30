# UC-05 repair-005 — Supply ongoing frames from the existing camera-off publisher

- Run 100ms-uc05-20261028-01-r1; parent Approved UC-05 prompt; category flow; trigger runtime.
- Fingerprint: camera-off-canvas-single-draw-no-sustained-media.
- Before sha256:402776d24f9abd99b0f8bdaf3e18f7d7f428a7a8a3e739dd74630ace63403fbb; automatic start 2026-10-28T19:12:58.844+07:00 / 1793189578844.
- Requested gpt-6.1-sol/high/standard; effective/token telemetry unavailable.
- Evidence: Host has a640x360 local camera-off canvas video and WHIP201; corrected public-origin Location and actual8189 loopback bindings are present, but stream returns READY after provider deadline. BroadcastPage.tsx draws canvas once before captureStream(5), then never updates it. StreamsService confirmation requires two available observations with inboundBytes increasing over200ms.

## Objective
Correct only the existing camera-off source so it continues generating actual frames while its track is live; preserve its Camera off appearance,5fps target and existing real WHIP/WHEP transport. Stop the drawing loop when the track is stopped/ended and retain all existing cleanup/authorization semantics. Never set provider success, forge bytes/stream state, bypass TLS/origin checks or use a fake receive result. No new business flow, API, schema, provider dependency or device permission is needed.

Run affected FE build/lint and rebuild current FE image. Verify actual provider delivery and viewer decode where available; retain only metadata, never token/SDP/media content. Capture end and append audit; no tests/test cases and no first-pass rewrite.
