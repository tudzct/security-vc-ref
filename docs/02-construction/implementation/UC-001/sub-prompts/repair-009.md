# Repair 009: MySQL native AIO initialization failure

- Run: RUN-UC001-001; category: technical; trigger: runtime.
- Evidence: Compose database reports `io_setup() failed with EAGAIN` and cannot initialize InnoDB; existing other workloads consume Docker host resources. The MySQL 8.4 image reports support for `--skip-innodb-use-native-aio`.
- Fingerprint: `mysql-innodb-native-aio-eagain`.
- Source before: `sha256:cb48bd1e12c6cfcb7aafccb0304e3b701754612067f35b0e5cbb4a5a47c88a67`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:29:27.874+07:00 / 1796228967875.

Configure this research MySQL container to disable native AIO, preserving data and all other services. Recheck Compose startup without deleting volumes or running tests.
