# Repair 010: isolate experiment database volume

- Run: RUN-UC001-001; category: technical; trigger: runtime.
- Evidence: backend gets MySQL `ER_ACCESS_DENIED_ERROR` using the newly configured local credentials, while the pre-existing named volume was initialized separately. No credentials are included in evidence.
- Fingerprint: `mysql-persistent-volume-credential-mismatch`.
- Source before: `sha256:5bfd9bf2b382f377dd95c2fc5f0c9968f4f98befb91dcaa8f2c74daf2c801818`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:31:43.377+07:00 / 1796229103378.

Use a new, uniquely named MySQL volume for this run. Preserve the existing volume and do not reset or migrate its data. Rebuild/restart the current stack and check health without creating tests.
