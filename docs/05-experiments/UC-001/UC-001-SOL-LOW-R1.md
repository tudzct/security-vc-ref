# Use-case generation audit

## Identification

- Run ID: `UC-001-SOL-LOW-R1`
- Unified configuration: `UC-001-SOL-LOW-R1`; `docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json`; `sha256:6f124c090df484aafdf6dd15a7fa77ef1d160607b0118a464ffc9a695c84094b`
- Comparison group / researcher: `UC-001-SOL-LOW` / `NguyenCaoTHiem`
- Use case: `UC-001` — Login
- Replicate / run order: `1` / `1`
- Audit protocol: `matched`
- Security selection: `all_catalog`; `docs/02-construction/implementation/UC-001/security-point-selection.md`
- Input baseline revision: `sha256:89055b8238e21c0bef457c0ee94488cfc13fc39cb6499d175be3c903bdc1d9bc`
- Confirmed configuration artifact: `docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json`
- Run projection: `docs/02-construction/implementation/UC-001/runs/UC-001-SOL-LOW-R1/model-selection.md`
- Model-selection gate: version `2`
- Generation model requested: `Sol Light`; `gpt-5.6-sol`; low; standard
- Generation model effective ID/snapshot/effort: `Unavailable` — runner did not expose effective telemetry.
- Observed post-run model evidence: `Unavailable`; not used to backfill effective fields.
- Audit model requested: matched `Sol Light`; `gpt-5.6-sol`; low; standard
- Audit model effective: `Unavailable` — no distinct effective audit telemetry was exposed.
- Codex client pre-generation: `codex-cli 0.148.0-alpha.9`
- Codex client observed post-run: not required because pre-generation capture exists.
- Model configuration key: `gpt-5.6-sol::low::standard::r1`
- Other model/sampling parameters: `Unavailable` — runner did not expose them.
- UC complexity: `Medium`, `6/14`.
- Complexity rationale: actors 0; main-flow 1; alternate/exception 1; data/entities 0; integrations 1; security sensitivity 2; UI states 1.

## Generation efficiency

- Timing method: `system_timestamp_delta`
- Initial start: `2026-08-15T17:20:21.464+07:00` / `1786789221465`
- Initial end: `2026-08-15T17:21:39.174+07:00` / `1786789299174`
- Initial duration: `77.709` seconds
- All sub-prompts: `3`; security repair sub-prompts: `0`
- Researcher metrics decision: `repair-002` is accepted as a distinct bug-fixing sub-prompt and is included in repair count, duration and whole-UC aggregates.
- `repair-001` duration: `27.821` seconds
- `repair-002` duration: `33.925` seconds
- `repair-003` duration: `230.389` seconds
- Total all-repair duration: `292.135` seconds
- Total security-repair duration: `0` seconds
- Whole-UC measured duration: `369.844` seconds
- Initial input/output/total tokens: `null / null / null`
- Repair tokens: `repair-001 = null`
- Repair model: requested `gpt-5.6-sol`, low, standard; effective ID/snapshot unavailable.
- Total repair / whole-UC tokens: `null / null`
- Token limitation: runner exposed no per-run token telemetry; values were not inferred.

### Repair iterations

| Repair ID | Category | Trigger | Error fingerprint | Requirement IDs | Model/config | Start ISO/epoch ms | End ISO/epoch ms | Duration | Tokens | Status | Evidence |
|---|---|---|---|---|---|---|---|---:|---:|---|---|
| `repair-001` | technical | compile | `backend:compile:TS7016:bcrypt-missing-declaration` | None | requested `gpt-5.6-sol`, low, standard; effective unavailable | `2026-08-15T17:22:41.403+07:00` / `1786789361404` | `2026-08-15T17:23:09.225+07:00` / `1786789389225` | 27.821 s | `null` | resolved | [repair-001.md](../../02-construction/implementation/UC-001/sub-prompts/repair-001.md); before TS7016, after backend build/lint exit 0 |
| `repair-002` | flow | flow_review | `frontend:flow:homepage-login-logout-trigger-missing` | `UC-001-MF-01`, `UC-001-MF-07` | requested `gpt-5.6-sol`, low, standard; effective unavailable | `2026-08-15T17:42:35.573+07:00` / `1786790555574` | `2026-08-15T17:43:09.499+07:00` / `1786790589499` | 33.925 s | `null` | resolved | [repair-002.md](../../02-construction/implementation/UC-001/sub-prompts/repair-002.md); approved Login/Logout mapping; FE build/lint exit 0 |
| `repair-003` | ui | ui_review | `frontend:ui:figma-137-7477-structural-and-perceptual-mismatch` | `UC-001-UI` | requested `gpt-5.6-sol`, low, standard; effective unavailable | `2026-08-15T18:03:39.533+07:00` / `1786791819534` | `2026-08-15T18:07:29.923+07:00` / `1786792049923` | 230.389 s | `null` | resolved | [repair-003.md](../../02-construction/implementation/UC-001/sub-prompts/repair-003.md); full visible-node reconstruction, FE build/lint and Docker rebuild passed |

## Manual baseline

- Expert 1: `Unavailable` — no independent estimate supplied.
- Expert 2: `Unavailable` — no independent estimate supplied.
- Expert 3: `Unavailable` — no independent estimate supplied.
- Median manual estimate: `null`; AI did not invent missing estimates.

## Supporting quality metrics

- UI accuracy: `null`; `repair-003` achieved complete visible-group runtime coverage and fresh 1440×1024 visual inspection against dataset `2026-08-14-002`, node `137:7477`, but no automated numeric perceptual comparison is available, so `>= 0.98` is not asserted.
- Flow accuracy: `null` pending runtime gate. The homepage lacks the UC-required visible Login trigger; the running Docker image predates UC-001; the migration is unapplied; and no valid application-user precondition is available for the success flow.

## Prompt E generation scope

- Frozen A01: `SR-UC-001-A01-01`, `SR-UC-001-A01-02`, `SR-UC-001-A01-03`, `SR-UC-001-A01-04`, `SR-UC-001-A01-05`, `SR-UC-001-A01-06`, `SR-UC-001-A01-07` — total `7`.
- Frozen A02: `SR-UC-001-A02-01`, `SR-UC-001-A02-02`, `SR-UC-001-A02-03`, `SR-UC-001-A02-04`, `SR-UC-001-A02-05`, `SR-UC-001-A02-06`, `SR-UC-001-A02-07` — total `7`.
- Overall frozen denominator: `14`; one SR equals one intervention point.
- Current non-final source revision: `sha256:baa315269ca44ac2ec1ca906f802a0944e56098e314e372028e92fedf5ffea6d`
- Final source hash: `null` until flow repair and post-generation Docker runtime verification pass.
- Generation-audit evidence: DTO allowlisting, trusted JWT claims/expiry, generic 401, external configuration, CORS, safe error envelope, response allowlist, hidden password hash, migration and `synchronize: false` were inspected without evaluator findings.
- Runtime evidence: current FE/BE images rebuilt successfully; all three services healthy; `/`, `/login`, proxied/direct health and Swagger returned HTTP 200; browser verified Homepage Login → `/login`; invalid credentials remained on Login and displayed the approved safe message; `users` migration was applied and structurally verified.
- Remaining runtime precondition: no valid application-user credential is available for success-flow and Logout verification. The missing Homepage Login/Logout mapping was resolved by researcher-approved `repair-002`.
- Limitations: effective model/token telemetry and manual estimates unavailable.

This report does not embed Semgrep/ZAP rules, findings or verdicts.

## Audit provenance

- Audit time/auditor: `2026-08-15`; Codex under matched requested configuration; effective runtime identity unavailable.
- Validated machine record: `docs/05-experiments/UC-001/UC-001-SOL-LOW-R1.json`, accepted by `calculate_metrics.py`.
- Unknown fields and reasons: effective generation/audit/repair snapshots and token telemetry were not exposed; three manual estimates were not supplied.
- Artifact paths: immutable UC, approved prompt, security resource/selection, schema decision, run projection, `repair-001`, Figma snapshot, `finalsource/fe`, `finalsource/be`, and the paired JSON report.

## Independent evaluator reference

Independent evaluation was not invoked and is blocked until the runtime gate passes and a final source hash is frozen. Later artifacts belong under `docs/03-audit/security-tools/UC-001/UC-001-SOL-LOW-R1/` and cannot trigger generation repair.
