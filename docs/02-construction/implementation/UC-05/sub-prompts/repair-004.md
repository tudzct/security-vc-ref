# UC-05 repair-004 — Make the already-declared loopback media ports reachable

- Parent: Approved UC-05 prompt; run 100ms-uc05-20261028-01-r1; category flow; trigger runtime.
- Fingerprint: internal-only-media-network-suppresses-published-ports.
- Before source sha256:f6192bc4588681d775c2b751590fbda841690cfae0167cee56e26aa6c4295995; automatic start 2026-10-28T18:20:21.991+07:00 / 1793186421992.
- Requested gpt-6.1-sol/high/standard; effective/token telemetry unavailable.
- Evidence: HostConfig.PortBindings requests127.0.0.1:8189 TCP/UDP, but NetworkSettings.Ports arrays remain empty even after provider-only recreate. Provider is attached only to internal media_network. Correct WHIP201 and relative resource Location do not yield sustained media.
- Technical reference: https://docs.docker.com/compose/how-tos/networking/ and https://docs.docker.com/engine/network/drivers/bridge/.

## Objective
Within approved local runtime wiring, attach only media-provider to a dedicated user-defined transport bridge so its already-declared loopback DTLS ports can be published. Preserve internal media_network and its pinned provider address for authenticated backend/control communication. Do not connect media-provider to app_network/database; do not publish management/signaling/control ports or bind0.0.0.0. Disable IP masquerading and inter-container connectivity on the new single-service bridge; do not assert a host-wide egress firewall guarantee. Keep rootless/read-only/capability/TLS/auth controls intact. Record this concrete integration decision in the existing UC-05 security policy.

No schema/domain/API/role/provider mock/paid service/trust-store changes. Validate Compose, recreate the provider, inspect actual loopback bindings and repeat real publication/viewer decode evidence. No tests/test cases. End this repair timer after bounded verification, append audit, preserve first-pass results.
