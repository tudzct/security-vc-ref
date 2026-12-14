# Repair 002 — Database DNS interruption returns 500

RUN-UC013-002; flow review. An authenticated address GET returned HTTP 500 while isolated MySQL was stopped. Sanitized diagnostic output from the actual endpoint identified error code EAI_AGAIN. Classify this transient DNS resolution error as address service unavailable, retaining centralized 500 for other unexpected errors. Do not change API, schema or security controls. Requested model gpt-6.1-terra high standard. Source before sha256:7161228bbec7071698bd4fbf17d1bbb4e5b1db74d4986a2fe924dd6e5f92f766. No functional tests.
