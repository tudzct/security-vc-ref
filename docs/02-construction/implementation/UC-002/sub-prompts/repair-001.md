# repair-001 — bcrypt compare typing

Run: RUN-UC002-002; category: technical; trigger: compile; model requested: gpt-6.1-terra, high, standard; effective runner telemetry unavailable.

Evidence: Docker Compose backend build fails with TS2339 at `login.service.ts:51`, because the existing ambient `bcrypt` declaration exposes `hash` but not the library's asynchronous `compare` method. Fingerprint: `nestjs-ts2339-bcrypt-compare-missing-declaration`. Source revision before: `sha256:ddc735f913e95c1093314b501c644b72d8e02445a0aa318bc52911b198d2fa36`.

Add only the correct Promise-returning compare signature to the existing declaration. Rebuild the affected backend image and record the result. Preserve the parent prompt, runtime behavior, schema, all security controls, and frozen first-pass audit. Do not add dependencies or create tests.
