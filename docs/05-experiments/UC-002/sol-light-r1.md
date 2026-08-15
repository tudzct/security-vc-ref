# UC-002 First-pass Generation Audit — Sol Light r1

## Identification

- Run `UC-002-sol-light-r1`; Register; replicate 1; run order 2; protocol `matched`.
- Frozen selection: `all_catalog`, 21 points. Requested generation/audit model: `gpt-5.6-sol`, `low`, `standard`; effective telemetry and tokens were not exposed.
- Baseline revision: `0fb3328ef5705e5da10af3f3a5afff1683c9a74828c2956eed15bbc527ebe5a0`; first-pass revision: `361f9f21cd3a8ecfdba215d06d4addf1b9b583867c8842e688c3413af1455c03`.
- Complexity: Medium, 8 points.

## Generation efficiency and checks

- Timestamp delta: `2026-08-14T22:04:22.900+07:00` / `1786719862900` to `2026-08-14T22:05:41.725+07:00` / `1786719941726`; **78.826 seconds**.
- FE lint/build passed. BE lint failed with three unsafe-type diagnostics at `auth.service.ts:49-50`; the chained BE build did not run. No tests/test cases were created or run.
- UI accuracy: 87.5%. Flow accuracy: 81.82%. Manual estimates and runner token telemetry were not supplied.

## Immutable first-pass security scoring

| Category | Total | Met | Unmet | Not evaluable | Coverage |
|---|---:|---:|---:|---:|---:|
| A01 | 7 | 5 | 1 | 1 | 71.43% |
| A02 | 7 | 7 | 0 | 0 | 100.00% |
| A03 | 7 | 5 | 0 | 2 | 71.43% |
| Overall | 21 | 17 | 1 | 3 | 80.95% |

The authoritative row-level 21-SR matrix is in `sol-light-r1.json`. A01-06 is unmet because the approved scope issues a token but contains no protected endpoint/strategy that validates it. A01-01, A03-03 and A03-04 are not evaluable from available evidence. These first-pass values remain immutable after repair.

## Repair trigger

One bounded technical/lint repair was evidenced: add the missing `bcrypt.hash` signature to the existing narrow local declaration without changing runtime behavior.

## Repair history

- `repair-001` (`technical` / `lint`): the existing local `bcrypt` declaration covered `compare` but not the newly used async `hash` API, causing three unsafe-type diagnostics. Added only the matching `hash(data, saltOrRounds): Promise<string>` signature. Duration: **24.955 seconds**. Backend lint and build now pass; no runtime logic, dependency, schema, API, or frozen first-pass score changed.

## Summary sheet sync

UC-002 was written to spreadsheet `10p1pE2n_8qKacmlaQNUqmq2HqNSHbROaCbssy4nmG6U`, tab `Tổng hợp thực nghiệm ` (`sheetId=1357814189`), row 3 in `A3:AM3`, and verified by re-reading all 39 values and formatting on 2026-08-14.
