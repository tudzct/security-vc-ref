# Desktop security-tool guidance

Security scanners are researcher-operated outside Docker.

- ZAP Desktop: use `$guide-zap-desktop-scan` and `docs/00-context/security/ZAP-DESKTOP-REFERENCE-WORKFLOW.md`.
- Semgrep: Desktop/manual workflow is not yet implemented; do not claim Semgrep coverage until a separate guide is approved.

Docker Compose is reserved for FE/BE/MySQL. Scanner catalogs, rule bundles, policies, image locks, runners and executable inputs are intentionally not stored in this directory.
