# repair-009: recognize temporary database DNS failure

UC-008 / RUN-UC008-001; category flow, trigger runtime. Requested model: gpt-6.1-terra high standard. Before: sha256:1f9fb66b6551aa3578f3708681fde77de9f7449eaa80506ec31a05a8501ec8b2.

Evidence: stopping the development database caused tracking to return 500 INTERNAL_ERROR. Temporary diagnostic instrumentation recorded Error code EAI_AGAIN; the original image was restored. UC E.3 requires service unavailability to return 503 TRACKING_UNAVAILABLE.

Add the observed temporary DNS resolution error to the existing connectivity classification. Preserve other exceptions, authorization, schema, public contract and all unrelated behavior. No tests or test cases.
