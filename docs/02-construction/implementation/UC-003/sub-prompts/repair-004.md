# Repair 004 — Restrict frontend host binding

- UC-003 / RUN-UC003-003; security / security_review; SR-UC-003-A01-07 (CWE-276)
- Before revision: sha256:d1c1437b5c8ef1033b237a649caab020adac1c1ea7643717bf5f7221e2f6305e
- Fingerprint: frontend-host-port-all-interfaces
- Evidence: finalsource/compose.yaml publishes frontend without a host IP; Compose reports 0.0.0.0 binding, while the project baseline requires loopback-only exposure.

Bind only the frontend published port to 127.0.0.1. Preserve container-internal routing, port selection, application behavior, API and schema. Recreate only the frontend service and inspect its binding. Do not create tests; append timing and audit, preserving first-pass evidence.
