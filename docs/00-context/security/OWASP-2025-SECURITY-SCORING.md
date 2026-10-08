# OWASP Top 10:2025 security scoring (CWE + MITRE)

Researcher-facing projection of `OWASP-2025-SECURITY-CATALOG.json`. Generation and audit automation must read the JSON catalog, not this file. Regenerate it with `import_cwe_catalog.py`.

## Active scope

- Catalog `OWASP-2025-CWE-MITRE-4.20`, version `2026-09-26`: **50 SEC**, each identifying one CWE from the OWASP Top 10:2025 official List of Mapped CWEs.
- Allocation A01→A10: 7–6–1–6–5–6–5–5–3–6 (study allocation; each CWE keeps its actual OWASP category).
- Scoring: each gate-selected SEC becomes one UC-specific SR worth exactly 1 point.
- Always pair a SEC ID with its CWE ID and the catalog version.

## Source

`resource/SEC-50-CWE-OWASP-2025-MITRE-Mitigations.xlsx` (sha256 `c722657b26d2b06650009e6cb791c4fdcaeb532baae252283bd1fa5c34e17114`), sheet `English`; MITRE CWE 4.20.

## Catalog

| SEC ID | CWE | Name | Static-review scope | Preferred mitigation |
| --- | --- | --- | --- | --- |
| SEC-A01-01 | CWE-862 | Missing Authorization | Inspect server-side authorization guards on protected endpoints. | #4 (Architecture and Design) |
| SEC-A01-02 | CWE-639 | Authorization Bypass Through User-Controlled Key | Inspect ownership checks on record lookups using user-controlled IDs. | #1 (Architecture and Design) |
| SEC-A01-03 | CWE-548 | Exposure of Information Through Directory Listing | Inspect directory-listing and sensitive-directory access settings. | #1 (Architecture and Design; System Configuration) |
| SEC-A01-04 | CWE-219 | Storage of File with Sensitive Data Under Web Root | Compare sensitive-file locations with the web root and access settings. | #1 (Implementation; System Configuration) |
| SEC-A01-05 | CWE-1275 | Sensitive Cookie with Improper SameSite Attribute | Inspect SameSite settings on sensitive cookies. | #1 (Implementation) |
| SEC-A01-06 | CWE-601 | URL Redirection to Untrusted Site ('Open Redirect') | Inspect redirect allowlists or fixed ID-to-destination mappings. | #3 (Architecture and Design) |
| SEC-A01-07 | CWE-276 | Incorrect Default Permissions | Inspect default resource permissions and access configuration. | #1 (Architecture and Design; Operation) |
| SEC-A02-01 | CWE-614 | Sensitive Cookie in HTTPS Session Without 'Secure' Attribute | Inspect the Secure attribute on cookies used in HTTPS sessions. | #1 (Implementation) |
| SEC-A02-02 | CWE-1004 | Sensitive Cookie Without 'HttpOnly' Flag | Inspect HttpOnly on sensitive cookies. | #1 (Implementation) |
| SEC-A02-03 | CWE-611 | Improper Restriction of XML External Entity Reference | Inspect XML parser settings disabling external entity expansion. | #1 (Implementation; System Configuration) |
| SEC-A02-04 | CWE-260 | Password in Configuration File | Inspect password storage locations, configuration permissions, and value protection. | #1 (Architecture and Design) |
| SEC-A02-05 | CWE-547 | Use of Hard-coded, Security-relevant Constants | Inspect security-sensitive constants and external configuration loading. | #1 (Implementation) |
| SEC-A02-06 | CWE-776 | Improper Restriction of Recursive Entity References in DTDs ('XML Entity Expansion') | Inspect recursive-entity handling and DTD restrictions before XML parsing. | #2 (Implementation) |
| SEC-A03-01 | CWE-1329 | Reliance on Component That is Not Updateable | Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope. | #4 (Implementation) |
| SEC-A04-01 | CWE-323 | Reusing a Nonce, Key Pair in Encryption | Inspect nonce uniqueness within the relevant key scope. | #1 (Implementation) |
| SEC-A04-02 | CWE-329 | Generation of Predictable IV with CBC Mode | Inspect CBC IV generation against the source's random-IV or encrypted-nonce approaches. | #1 (Implementation) |
| SEC-A04-03 | CWE-296 | Improper Following of a Certificate's Chain of Trust | Inspect certificate-chain validation calls and trust-store configuration. | #2 (Implementation) |
| SEC-A04-04 | CWE-523 | Unprotected Transport of Credentials | Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence. | #1 (Operation; System Configuration) |
| SEC-A04-05 | CWE-759 | Use of a One-Way Hash without a Salt | Inspect library-managed salting or a distinct random salt per password. | #2 (Architecture and Design) |
| SEC-A04-06 | CWE-916 | Use of Password Hash With Insufficient Computational Effort | Inspect password-hash algorithms and work-factor parameters; a stated applicable parameter baseline is needed to conclude strength. | #1 (Architecture and Design) |
| SEC-A05-01 | CWE-89 | Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection') | Trace query data flow and inspect parameter binding; focus on Parameterization. | #2 (Architecture and Design) |
| SEC-A05-02 | CWE-78 | Improper Neutralization of Special Elements used in an OS Command ('OS Command Injection') | Inspect inputs reaching process calls; prioritize library APIs instead of shell commands, or appropriate safe argument separation. | #1 (Architecture and Design) |
| SEC-A05-03 | CWE-79 | Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting') | Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping. | #6 (Implementation) |
| SEC-A05-04 | CWE-93 | Improper Neutralization of CRLF Sequences ('CRLF Injection') | Inspect CR/LF handling before use in CRLF-delimited output. | #2 (Implementation) |
| SEC-A05-05 | CWE-95 | Improper Neutralization of Directives in Dynamically Evaluated Code ('Eval Injection') | Inspect externally influenced eval calls and refactoring that eliminates dynamic evaluation. | #1 (Architecture and Design; Implementation) |
| SEC-A06-01 | CWE-598 | Use of HTTP Request With Sensitive Query String | Inspect whether sensitive data is sent in query strings, bodies, or headers. | #1 (Implementation) |
| SEC-A06-02 | CWE-539 | Use of Persistent Cookies Containing Sensitive Information | Inspect persistent-cookie contents and lifetime settings. | #1 (Architecture and Design) |
| SEC-A06-03 | CWE-525 | Use of Web Browser Cache Containing Sensitive Information | Inspect cache policy on sensitive pages and forms. | #2 (Implementation) |
| SEC-A06-04 | CWE-1022 | Use of Web Link to Untrusted Target with window.opener Access | Inspect external-link rel attributes and window.opener handling. | #2 (Implementation) |
| SEC-A06-05 | CWE-602 | Client-Side Enforcement of Server-Side Security | Compare client-side security checks with corresponding server-side enforcement. | #1 (Architecture and Design) |
| SEC-A06-06 | CWE-1021 | Improper Restriction of Rendered UI Layers or Frames | Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content. | #3 (Implementation) |
| SEC-A07-01 | CWE-613 | Insufficient Session Expiration | Inspect session/token expiry settings and server-side expiry enforcement. | #1 (Implementation) |
| SEC-A07-02 | CWE-620 | Unverified Password Change | Inspect authenticated password-change flow and current-password verification. | #1 (Architecture and Design) |
| SEC-A07-03 | CWE-307 | Improper Restriction of Excessive Authentication Attempts | Inspect failed-login throttling, timeout/lockout, or equivalent controls. | #1 (Architecture and Design) |
| SEC-A07-04 | CWE-297 | Improper Validation of Certificate with Host Mismatch | Inspect hostname validation as well as certificate-chain trust. | #1 (Architecture and Design) |
| SEC-A07-05 | CWE-259 | Use of Hard-coded Password | Inspect authentication paths for hard-coded passwords and replacement secret-loading mechanisms. | #1 (Architecture and Design) |
| SEC-A08-01 | CWE-353 | Missing Support for Integrity Check | Assess message integrity where the protocol specifies a checksum; a checksum does not prove adversarial authenticity. | #2 (Implementation) |
| SEC-A08-02 | CWE-427 | Uncontrolled Search Path Element | Inspect executable/library paths and search-path controls. | #2 (Implementation) |
| SEC-A08-03 | CWE-502 | Deserialization of Untrusted Data | Inspect deserialization sources and object-type/input restrictions; signatures alone are insufficient when keys or trust boundaries are unknown. | #2 (Implementation) |
| SEC-A08-04 | CWE-565 | Reliance on Cookies without Validation and Integrity Checking | Inspect validation and integrity protection of cookies used in security decisions. | #3 (Architecture and Design) |
| SEC-A08-05 | CWE-915 | Improperly Controlled Modification of Dynamically-Determined Object Attributes | Inspect allowlists for mass-assigned attributes and server-side enforcement. | #3 (Implementation) |
| SEC-A09-01 | CWE-117 | Improper Output Neutralization for Logs | Inspect untrusted data handling before log sinks, encoding, and record structure. | #2 (Implementation) |
| SEC-A09-02 | CWE-532 | Insertion of Sensitive Information into Log File | Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope. | #1 (Architecture and Design; Implementation) |
| SEC-A09-03 | CWE-778 | Insufficient Logging | Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code. | #2 (Implementation) |
| SEC-A10-01 | CWE-252 | Unchecked Return Value | Inspect return-value checks and error branches for scoped calls. | #1 (Implementation) |
| SEC-A10-02 | CWE-478 | Missing Default Case in Multiple Condition Expression | Inspect switch/dispatch coverage and handling of invalid or unhandled values. | #1 (Implementation) |
| SEC-A10-03 | CWE-484 | Omitted Break Statement in Switch | Inspect switch break/return statements and documented intentional fall-through. | #1 (Implementation) |
| SEC-A10-04 | CWE-460 | Improper Cleanup on Thrown Exception | Inspect finally/defer/context-manager/RAII cleanup on exception paths. | #1 (Implementation) |
| SEC-A10-05 | CWE-215 | Insertion of Sensitive Information Into Debugging Code | Inspect debug statements and build configuration for sensitive information exposure. | #1 (Implementation) |
| SEC-A10-06 | CWE-550 | Server-generated Error Message Containing Sensitive Information | Inspect configuration and error handlers that prevent detailed server errors reaching users. | #1 (Architecture and Design; System Configuration) |

## Scoring rules

- **met:** The CWE's scoped behavior exists and inspectable source/configuration evidence shows the preferred mitigation, or an equivalent MITRE alternative or coherent set of controls, addresses that behavior on every relevant path. A supporting or defense-in-depth measure alone is not met.
- **unmet:** Direct inspectable evidence of the scoped weakness: a relevant path that exhibits the CWE behavior, or a fully inspected applicable path where no adequate control exists.
- **not_evaluable / not_applicable:** The UC/application does not contain the scoped behavior, component or data flow named by static_review_scope.
- **not_evaluable / insufficient_evidence:** The scoped behavior exists but the evidence needed to decide is outside the retained or authorized source/configuration boundary.
- Do not count the same control or defect as evidence for more than one overlapping SEC without a requirement-specific rationale.

## License

This catalog governs independent security-resource generation and post-generation source-based measurement.

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation.

CWE™ is free to use by any organization or individual for any research, development, and/or commercial purposes, per these CWE Terms of Use. Accordingly, The MITRE Corporation hereby grants you a non-exclusive, royalty-free license to use CWE for research, development, and commercial purposes. Any copy you make for such purposes is authorized on the condition that you reproduce MITRE’s copyright designation and this license in any such copy. CWE is a trademark of The MITRE Corporation.

https://cwe.mitre.org/about/termsofuse.html
