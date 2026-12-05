# Repair 005 — preserve origin port through proxy

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: flow / runtime
- Fingerprint: cart-origin-rejected-proxy-strips-port
- Evidence: POST /api/v1/cart/items via frontend on port 63492 returns 400 for same-origin Origin; nginx forwards Host as $host, omitting the browser port, and cart.controller.ts compares the full origin to request host.
- Source before: sha256:3f2842457a34f4f9fac4af53f53b899a20b1851632e9d6fb07ed63b7ff4a7fd5
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:19:48.767+07:00 / 1796440788767

Preserve the incoming host and port when proxying to the backend so legitimate same-origin cart mutations pass the existing origin check. Do not weaken origin checking or change API, schema or ownership. Rebuild and verify the relevant runtime flow; do not create tests.
