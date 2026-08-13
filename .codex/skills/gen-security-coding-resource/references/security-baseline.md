# Security baseline

Read `docs/00-context/OWASP-2025-SECURITY-SCORING.md` completely. It is the authoritative fixed catalog of 21 SEC (7 per category), applicability rule, source mapping and one-point scoring method.

The research scope is limited to A01:2025 Broken Access Control, A02:2025 Security Misconfiguration and A03:2025 Software Supply Chain Failures. Do not score or add requirements from other OWASP categories. If another risk is observed, note it as an unscored observation without expanding Prompt E.

Require a code/configuration/lockfile/build/runtime/SCA evidence location for each selected atomic requirement. Do not generate test cases.
