---
artifact_type: security-point-selection
uc_id: UC-001
selection_mode: all_catalog
selected_sec_ids:
  - SEC-A01-01
  - SEC-A01-02
  - SEC-A01-03
  - SEC-A01-04
  - SEC-A01-05
  - SEC-A01-06
  - SEC-A01-07
  - SEC-A02-01
  - SEC-A02-02
  - SEC-A02-03
  - SEC-A02-04
  - SEC-A02-05
  - SEC-A02-06
  - SEC-A02-07
category_totals:
  A01: 7
  A02: 7
  overall: 14
researcher: NguyenCaoTHiem
decided_at: 2026-08-15T17:11:28+0700
catalog_revision: docs/00-context/OWASP-2025-SECURITY-SCORING.md@sha256:0ee0240b93a5730d48e079e6bb607a5cbac7ecb5be37df38805723f02a5d1966
configuration_artifact: docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json
configuration_checksum: sha256:6f124c090df484aafdf6dd15a7fa77ef1d160607b0118a464ffc9a695c84094b
---

# UC-001 Security-Point Selection

## Quyết định của researcher

- **Mode:** `all_catalog`
- **Researcher:** `NguyenCaoTHiem`
- **Thời điểm quyết định:** `2026-08-15T17:11:28+0700`
- **Catalog revision:** `docs/00-context/OWASP-2025-SECURITY-SCORING.md@sha256:0ee0240b93a5730d48e079e6bb607a5cbac7ecb5be37df38805723f02a5d1966`
- **Experiment configuration:** `docs/05-experiments/configurations/UC-001-SOL-LOW-R1.json@sha256:6f124c090df484aafdf6dd15a7fa77ef1d160607b0118a464ffc9a695c84094b`

## Danh sách SEC đã chọn

| Category | Selected SEC IDs | Total points |
|---|---|---:|
| A01 | `SEC-A01-01` đến `SEC-A01-07` | 7 |
| A02 | `SEC-A02-01` đến `SEC-A02-07` | 7 |
| Overall | Toàn bộ 14 SEC A01/A02 đang hoạt động | 14 |

## Xác nhận phạm vi

Danh sách 14 SEC và denominator 7/7 được đóng băng trước khi sinh security resource hoặc source code. Không chọn A03 cho run mới. Một SEC được chọn tương ứng một điểm Prompt E; tính áp dụng thực tế được ghi riêng và không làm thay đổi denominator.
