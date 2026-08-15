# Security baseline

Read `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json` completely. It is the sole machine-readable and AI-authoritative catalog of 48 A01/A02 SEC (A01=22, A02=26), applicability rules, source mappings, source URLs, ASVS detail and one-point scoring method. Do not read or derive generation data from `OWASP-2025-SECURITY-SCORING.md`; that file is a researcher-facing projection only. A03 is not selectable.

New-run research scope is limited to A01:2025 Broken Access Control and A02:2025 Security Misconfiguration. Historical A03 rows must not be selected. If another risk is observed, note it as an unscored observation without expanding Prompt E.

Require a code/configuration/lockfile/build/runtime/SCA evidence location for each selected atomic requirement. Do not generate test cases.
