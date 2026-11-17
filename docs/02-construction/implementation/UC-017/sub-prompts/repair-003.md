# repair-003 — enforce the bodyless GET and single feedback normalization

Category: flow

Trigger: flow_review

Source revision: `93d130002637da2d9c8ba5951ff2f316ad3183c6`

Request-contract inspection shows that the shared account-order detail validator rejects only object bodies with keys, so a present empty JSON object or primitive GET body can pass even though UC-017 permits no GET body. It also shows feedback trimming in both the DTO transform and service. Treat any defined parsed GET body as invalid while preserving normal bodyless GET behavior, and consume the DTO's already-normalized feedback without trimming again in the review service. Keep the approved validation envelope, field path and all business behavior unchanged.
