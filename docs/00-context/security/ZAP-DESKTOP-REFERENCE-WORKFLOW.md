# ZAP Desktop reference workflow

## Purpose

ZAP Desktop is the active researcher-operated dynamic security scanner for this research product. Docker Compose runs FE/BE/MySQL only. There is no active Desktop-versus-Docker parity objective and no claim that scan completion proves the application secure.

## Local runtime

- Frontend: `http://localhost:8080`.
- Backend/OpenAPI: `http://localhost:3000/docs-json` and `http://localhost:3000/api/**`.
- Recommended ZAP Desktop proxy: `127.0.0.1:8090`, avoiding the FE port.
- MySQL is not a direct ZAP target.

## Tracks and maturity

| Track | Current status | Coverage intent |
|---|---|---|
| `be-anonymous` | implemented | OpenAPI discovery, passive scan, active scan, sanitized report |
| `fe-anonymous` | implemented | manual browser discovery, traditional and AJAX/client spiders, passive and active scan, sanitized receipt and raw report |
| `be-authenticated` | implemented | JSON login, header-based Bearer JWT session handling, valid authenticated requests, passive and active scan |
| `fe-authenticated` | not-implemented | authenticated browser behavior with an approved runtime-only auth contract |
| `ownership-bola` | not-implemented | two-user cross-ownership checks using approved seeded objects |

Use `$guide-zap-desktop-scan` for the executable, one-step-at-a-time procedure. The skill is authoritative for the interaction contract and routes to the track-specific references.

## Evidence contract

Create one workspace under `security-tools/zap-desktop/runs/<RUN-ID>/`. Store original session databases and reports under Git-ignored `raw/`; this keeps local evidence together without committing potentially sensitive content. Store the sanitized receipt and optional sanitized report under `evidence/`, and the sanitized ZAP core/add-on inventory under `inventory/`.

The guide must print absolute session and report paths so the researcher can copy/paste them directly into ZAP. Record authorized targets, source hash, exact context scope, Desktop scan-policy settings, discovered/valid operations, passive/active completion, required raw-report path and known limitations. Screenshots are optional troubleshooting aids for configuration confusion or mismatches, not routine completion evidence. After completion, ask whether the researcher wants analysis or a rendered report and which available template/format to use; do not inspect or summarize the raw report by default. The installed Desktop add-ons are the rule source; there is no repository ZAP catalog. Keep credentials and tokens runtime-only.

Historical Docker/parity documents and evidence are provenance only and must not be used as the current execution instructions.
