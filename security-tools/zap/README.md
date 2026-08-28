# ZAP Desktop support assets

The active scanner is researcher-operated ZAP Desktop. Docker Compose is used only to run FE/BE/MySQL from `finalsource/compose.yaml`.

This directory retains `catalog/` as canonical rule provenance and `policies/` as reference policy definitions for Desktop configuration.

Use `$guide-zap-desktop-scan` for the interactive procedure and `templates/operations/zap-desktop-scan-session.template.json` for sanitized evidence. Raw ZAP sessions and reports stay outside Git by default.

Docker runners and scanner Compose files are retired. Historical rule/configuration artifacts cannot authorize or execute Desktop scans. The retirement record is under `docs/03-audit/security-tools/zap/`.
