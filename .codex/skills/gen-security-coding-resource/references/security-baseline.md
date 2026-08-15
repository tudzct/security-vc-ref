# Security baseline

Read `docs/00-context/OWASP-2025-SECURITY-SCORING.md` completely. It is the authoritative active catalog of 14 A01/A02 SEC (7 per category), applicability rule, source mapping and one-point scoring method. A03 rows are historical only.

New-run research scope is limited to A01:2025 Broken Access Control and A02:2025 Security Misconfiguration. Historical A03 rows must not be selected. If another risk is observed, note it as an unscored observation without expanding Prompt E.

Require a code/configuration/lockfile/build/runtime/SCA evidence location for each selected atomic requirement. Do not generate test cases.
