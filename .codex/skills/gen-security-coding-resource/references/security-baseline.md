# Security baseline

Read `docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json` completely. It is the sole machine-readable and AI-authoritative catalog (`schema_version` 2.0): 50 SEC IDs, each identifying one CWE from the OWASP Top 10:2025 official List of Mapped CWEs, allocated A01–A10 = 7–6–1–6–5–6–5–5–3–6. Each record carries the MITRE CWE 4.20 name/description, a study-selected `static_review_scope`, a `preferred_mitigation` and the verbatim `potential_mitigations` by phase. Do not read or derive generation data from `OWASP-2025-SECURITY-SCORING.md` (researcher projection). IDs outside the active catalog are not selectable.

Always pair a SEC ID with its `cwe_id` and the catalog version.

Project selected catalog records exactly with `scripts/render_security_resource.py`. The projection includes the CWE description, static-review scope, preferred mitigation and every Potential Mitigations phase row marked `prompt_e_included` (Architecture and Design, Implementation, System Configuration, Installation); in RQ3 it is assessment input only and never enters a coding or repair prompt. Do not contextualize MITRE prose or create additional controls. UC analysis may add traceability metadata only and must not change the projected SR. The catalog is complete; do not supplement it from external sources. If a field appears missing, stop and report the catalog defect.

When AI-assisted selection is requested, read `docs/00-context/security/SECURITY-SCOPE-SUGGESTION-BASELINE.json`. Use it only to rank the 50 catalog records against each record's `static_review_scope` and explain expected evidence and `not_evaluable` risk (distinguishing `not_applicable` from `insufficient_evidence`) before configuration confirmation. Persist the proposal from `templates/research/security-scope-suggestion.template.json`; the researcher-confirmed exact IDs remain the gate decision.

If another risk is observed, note it as an unscored observation without expanding the frozen security-resource denominator.

Require a source/configuration (or supporting build/runtime) evidence location for each selected requirement. Do not generate test cases.

To refresh the catalog from a new workbook version, copy the workbook into `resource/` and run `scripts/import_cwe_catalog.py` (requires `openpyxl`). Never overwrite a catalog version already referenced by a Confirmed configuration.
