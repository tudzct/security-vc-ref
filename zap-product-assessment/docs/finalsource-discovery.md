# finalsource M2 discovery — no application traffic

Read-only discovery on 2026-10-18. `.env`, credential values and TLS private keys were not opened. Docker inspection selected identity/network/port metadata, not `Config.Env`. Evidence: `evidence/m2-binding/finalsource-container-metadata.json`.

## Source-derived candidates

`../../finalsource/compose.yaml`: MySQL 8.4, NestJS backend port3000 on `app_network`, frontend Nginx TLS8443 published on loopback `${APP_PORT:-8080}`. Container default is development; this is not proof of test/staging authority. Startup candidate: `docker compose up --build` from finalsource, but this session did not start/rebuild/reconfigure it. Do not run that against the existing instance without an owner deployment decision.

`be/src/main.ts`: global prefix `/api`; Swagger setup at `/docs` only outside production. Nest's default JSON document candidate is `/docs-json`, not runtime verified. `be/src/health.controller.ts`: GET health returns `{status:'ok'}`; `response.interceptor.ts` wraps successful responses as `{success:true,message:...,data:{status:'ok'}}`. Public contract candidate: GET `/api/health`, HTTP200, `/success=true`, `/data/status="ok"`.

All business GET controllers inspected use JwtAuthGuard (accounts, savings, transactions, expenses, categories/options, goals, bills). Login/register are POST. None is in this anonymous GET pilot. Full generated OpenAPI can include protected/mutation endpoints and must not be imported wholesale. `profiles/finalsource.public.openapi.json` is a local, source-derived proposed subset containing only GET `/api/health`; it is not a fetched or runtime-confirmed Swagger document.

`fe/nginx.conf`: TLS1.2/1.3, `/api` and `/docs` reverse proxy to backend3000; SPA fallback elsewhere. Certificate/private-key mounts are under `.local-tls`; keys were not read. Historical BASELINE/UC012 runbook ports and projects differ from current compose metadata; do not adopt them as current scope.

## Runtime metadata observed (no HTTP health claim)

Current frontend publishes 127.0.0.1:8080→8443, making `https://localhost:8080` a candidate frontend scope. Backend container `finalsource-zap-test-backend-1` is running at `172.18.0.2:3000` on bridge network `finalsource-zap-test_app_network`, without a host publication. Exact container ID, immutable image ID, network ID and StartedAt are in the metadata evidence and candidate profile. This is container identity evidence, not proof that HTTP health/build/schema responds as source suggests. Mutable bind mounts are rejected by the adapter; image identity alone cannot certify mutable application files or database contents.

`docker-existing-http-v1` supports only an owner-approved direct HTTP backend origin using literal Docker IPv4 and exact GET paths. It rejects HTTPS, hostnames/DNS, IPv6, auth, active, browser and dependency origins. Selecting backend HTTP requires its own explicit scope approval. The frontend HTTPS candidate is unsupported and cannot silently fall back to backend HTTP. No DNS lookup or TLS validation has been performed against finalsource. No target health/schema/seed/crawl request has been sent.

## Owner completion (one grouped request already sent)

Supply owner and issuer identities, approval reference + validity window; exact environment identity and evidence reference; approve one exact origin/container/image/network/StartedAt binding; confirm GET `/api/health` status/body oracle and the proposed minimal coverage denominator; approve read-only health/crawl/import/seed, 2rps, one runner, 1800s total, retention30days. Name the findings reviewer separately; this does not fabricate reviewer sign-off. Candidate `environment.kind=staging` is a proposed label and must be confirmed. Draft markers remain non-executable; metadata alone grants no authority.

## Later metadata readback — stability blocker

`evidence/m2-binding/finalsource-read-only-summary.json` records a later Docker-only readback: the same backend container/image/network/address had a different StartedAt from the candidate profile, with restartCount401 and OOMKilled=false at that observation. Cause is unverified. No assessment request or target mutation was performed to investigate it. The candidate profile intentionally keeps the discovery snapshot, so it cannot silently authorize a restarted instance. Owner/environment operator must establish a stable approved test instance; then refresh and approve the exact binding before pilot. Do not repeatedly update StartedAt to make validation pass while the container keeps restarting. This is a runtime readiness blocker in addition to missing authority, not a request for credentials.

## Owner message received

The human reply grants exactly backend anonymous GET `/api/health`, its HTTP200/JSON assertions and OpenAPI subset, ≤2rps/one runner/1800s, 30-day restricted evidence outside Git; no target mutations, auth, active or broader coverage. Permission receipt UTC2026-10-18T05:33:50, expiry UTC2026-10-19T05:33:50, using observed receipt time (original message creation timestamp unavailable). The receipt references the actual in-chat reply; no outside approval is invented. Restricted receipt/preflight evidence is under `runs/finalsource-preflight-cda09eaa2a654f6ba6f998c443e7b405/`, indexed by ignored `evidence/m2-binding/finalsource-authorization-index.json`.

Owner/issuer/reviewer name entries in the reply are still literal bracket placeholders; no names were inferred. Already granted scope/oracle/budgets do not need reconfirmation. A further readback saw StartedAt2026-10-18T05:33:44.892318458Z, differing from both earlier observations; container/image/network/IP stayed the same. The product step is not started, block/clean, zero assessment HTTP requests and zero scanner resources. Establish stable target and resolve the identity drift/remaining identifiers before executable authority or pilot. No current scope was substituted and no target was restarted/stopped/removed.
