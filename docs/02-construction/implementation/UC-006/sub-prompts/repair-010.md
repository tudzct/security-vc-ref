# Repair 010 — preserve catalog and cart service failure responses

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: flow / flow_review
- Fingerprint: cart-service-failure-classification
- Evidence: UC06 specifies CATALOG_UNAVAILABLE and CART_UNAVAILABLE with HTTP 503; read catches catalog exceptions as cart errors and mutate has no service-failure mapping.
- Source before: sha256:98392e06caec797c104514b1a00894b281e45c726816454c4db924d4af7a5f0d
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:30:58.754+07:00 / 1796441458754

Map failures in catalog lookup to the declared catalog error, preserve explicit business HTTP errors, and map other cart persistence failures to the declared cart error. Do not change schema or public contract. Rebuild backend; do not create tests.
