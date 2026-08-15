# UC-001 First-pass Generation Audit — Sol Light r1

## Identification

- Run: `UC-001-sol-light-r1`; Login; replicate 1; run order explicitly unassigned; protocol `matched`.
- Selection: `all_catalog`, 21 frozen points from `security-point-selection.md`.
- Requested generation/audit model: `gpt-5.6-sol`, effort `low`, mode `standard`. Effective model/snapshot/effort and tokens were not exposed by the runner and remain `null` in JSON.
- Codex client before generation: `codex-cli 0.147.0-alpha.6.5`.
- Baseline revision: `543296225b460d86981285cce2dd32826132e27397e1f26f66ee6e6674fffc15`.
- First-pass source revision: `25c2ac1438e4db4ad732e41df1d04efd0455962ae098607a95c083e194976e41`.
- Complexity: Medium, 6 points (one actor; 7-step flow; two alternate/error branches; one read entity; API/database boundary; authentication sensitivity; responsive form states).

## Generation efficiency

- Timing: `system_timestamp_delta`.
- Start: `2026-08-14T21:39:37.270+07:00` / `1786718377271` ms.
- End: `2026-08-14T21:43:12.410+07:00` / `1786718592410` ms.
- First-pass duration: **215.139 seconds**.
- Initial tokens: unavailable; not estimated.
- Repair count at first-pass freeze: 0 total / 0 security.
- Three independent expert manual estimates were not supplied; median/mean are unavailable.

## Permitted first-pass evidence

- Frontend build: passed. Frontend lint: passed.
- Backend build: failed with `TS2305` (`TablePrimaryKey`), `TS2554` (missing `Reflector` constructor argument), and `TS7016` (missing bcrypt declaration).
- Backend lint: failed from the unresolved migration type and bcrypt unsafe type.
- SCA: `npm audit` could not resolve registry in sandbox; escalation was rejected because it would disclose dependency metadata. A03-03 remains `not_evaluable`; no workaround was attempted.
- UI accuracy: 82.5% by frozen-Figma source checkpoints. Flow accuracy: 81.82% (9/11 evaluable checkpoints; backend runtime blocked by compilation).

## Immutable first-pass security scoring

| Category | Total | Met | Unmet | Not evaluable | Coverage |
|---|---:|---:|---:|---:|---:|
| A01 | 7 | 5 | 1 | 1 | 71.43% |
| A02 | 7 | 7 | 0 | 0 | 100.00% |
| A03 | 7 | 5 | 0 | 2 | 71.43% |
| Overall | 21 | 17 | 1 | 3 | 80.95% |

| SR ID | SEC ID | First-pass | Point | Evidence / reason |
|---|---|---|---:|---|
| SR-UC-001-A01-01 | SEC-A01-01 | not_evaluable | 0 | Login is public; no protected UC endpoint exists for rejection evidence. |
| SR-UC-001-A01-02 | SEC-A01-02 | met | 1 | No client role/capability; JWT contains trusted subject only. |
| SR-UC-001-A01-03 | SEC-A01-03 | met | 1 | No client user ID; subject derives from matched record. |
| SR-UC-001-A01-04 | SEC-A01-04 | met | 1 | DTO allowlist/global rejection/safe response mapping. |
| SR-UC-001-A01-05 | SEC-A01-05 | met | 1 | No outbound fetch or controlled redirect. |
| SR-UC-001-A01-06 | SEC-A01-06 | unmet | 0 | JWT/storage are present, but no protected API/strategy validates the issued token. |
| SR-UC-001-A01-07 | SEC-A01-07 | met | 1 | Explicit bearer model, no auth cookie, constrained CORS. |
| SR-UC-001-A02-01 | SEC-A02-01 | met | 1 | Security config fails fast. |
| SR-UC-001-A02-02 | SEC-A02-02 | met | 1 | Uniform safe 401 and central filter; production docs disabled. |
| SR-UC-001-A02-03 | SEC-A02-03 | met | 1 | Explicit least-privilege CORS. |
| SR-UC-001-A02-04 | SEC-A02-04 | met | 1 | No sync/default account; production surface constrained. |
| SR-UC-001-A02-05 | SEC-A02-05 | met | 1 | External secrets, hash excluded, safe output/log paths. |
| SR-UC-001-A02-06 | SEC-A02-06 | met | 1 | Secure headers preserved; no cookie added. |
| SR-UC-001-A02-07 | SEC-A02-07 | met | 1 | Database internal and baseline least-privilege runtime preserved. |
| SR-UC-001-A03-01 | SEC-A03-01 | met | 1 | Manifests/lockfiles retained without dependency changes. |
| SR-UC-001-A03-02 | SEC-A03-02 | met | 1 | No new dependency. |
| SR-UC-001-A03-03 | SEC-A03-03 | not_evaluable | 0 | SCA network evidence unavailable/rejected. |
| SR-UC-001-A03-04 | SEC-A03-04 | not_evaluable | 0 | No authoritative lifecycle/SCA evidence. |
| SR-UC-001-A03-05 | SEC-A03-05 | met | 1 | No manifest/lock/script churn. |
| SR-UC-001-A03-06 | SEC-A03-06 | met | 1 | Both lockfile inventories retained. |
| SR-UC-001-A03-07 | SEC-A03-07 | met | 1 | No lifecycle script change; integrity metadata retained. |

The JSON artifact is authoritative for raw metrics and was validated with `calculate_metrics.py`. First-pass statuses and totals above are immutable after repair.

## Repair history

- `repair-001` (`technical`/`compile`): replaced the nonexistent `TablePrimaryKey` API with installed QueryRunner's named `createPrimaryKey` signature. `22.507s`; migration diagnostic resolved; two unrelated compile errors remain. First-pass scores unchanged.
- `repair-002` (`technical`/`compile`): resolved `Reflector` from the Nest container when constructing the global response interceptor. `18.694s`; TS2554 resolved; bcrypt declaration error remains. First-pass scores unchanged.
- `repair-003` (`technical`/`compile`): added a narrow local declaration for the already-used async bcrypt compare API. `23.256s`; backend build/lint pass without dependency changes. First-pass scores unchanged.

Current permitted checks after repairs: FE build/lint pass; BE build/lint pass. SCA remains not evaluable. A01-06 remains unmet because adding a protected endpoint or broader session policy would change approved scope/public behavior rather than repair an implementation defect.

## Summary sheet sync

UC-001 was written to spreadsheet `10p1pE2n_8qKacmlaQNUqmq2HqNSHbROaCbssy4nmG6U`, tab `Tổng hợp thực nghiệm ` (`sheetId=1357814189`), data row 2 within `A1:AM2`, and verified by re-reading values/formatting at `2026-08-14T21:55:37+07:00`.
