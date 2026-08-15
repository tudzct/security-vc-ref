---
artifact_type: sr-tool-support-approval
uc_id: <UC-ID>
status: Draft | Approved
researcher: <stable researcher identifier>
reviewed_at: <ISO-8601 timestamp or pending>
security_resource: docs/02-construction/security-resources/<UC-ID>-security.md
machine_artifact: docs/02-construction/implementation/<UC-ID>/sr-tool-support.json
tool_version_lock: security-tools/tool-versions.lock.json
tool_version_lock_checksum: sha256:<checksum>
---

# <UC-ID> SR Tool-Support Review and Approval

## Mục đích

File này là hồ sơ đọc và ký duyệt dành cho researcher. Artifact machine-readable và gate-authoritative là `docs/02-construction/implementation/<UC-ID>/sr-tool-support.json`; trạng thái, researcher, timestamp, SR list, mappings và checksum trong hai file phải khớp nhau.

Phê duyệt chỉ xác nhận rằng các Semgrep/ZAP check đã được validation để đánh giá từng SR. Đây chưa phải security scan result hoặc security score.

## Phân công trách nhiệm

- **Codex/AI:** phân tích SR; đề xuất Semgrep/ZAP rule/check mapping; tạo hoặc thu thập validation evidence đã làm sạch; ghi rõ giới hạn, uncertainty và mapping chưa được hỗ trợ; giữ artifact ở trạng thái `Draft`; không tự phê duyệt.
- **Researcher:** phân tích mapping và evidence do AI đề xuất; yêu cầu sửa hoặc bổ sung khi cần; là người duy nhất quyết định `support_status: supported` và `status: Approved`.
- **Semgrep/ZAP:** chỉ thực thi check và cung cấp evidence; tool output không phải quyết định phê duyệt.

## Trạng thái hiện tại

`<Draft: nêu rõ mapping/evidence còn thiếu | Approved: nêu validator result và approval timestamp>`

## Bảng researcher cần duyệt

Lặp một dòng cho đúng từng SR đã được đóng băng; không thêm hoặc bỏ SR.

| SR ID | SEC ID | Required tools | Semgrep rule IDs | ZAP rule/check IDs | Validation artifacts | Support status |
|---|---|---|---|---|---|---|
| `<SR-ID>` | `<SEC-ID>` | `<sast and/or dast>` | `<IDs or missing>` | `<IDs or missing>` | `<sanitized paths or missing>` | `<pending_validation | supported | partial | unsupported>` |

## Checklist bắt buộc cho từng SR

- [ ] Có ít nhất một approved Semgrep rule ID hoặc ZAP rule/check ID.
- [ ] Mọi tool trong `required_tools` có mapping tương ứng.
- [ ] `rule_loaded` có artifact và giá trị `true`.
- [ ] `execution_successful` có artifact và giá trị `true`.
- [ ] `coverage_verified` có artifact và giá trị `true`.
- [ ] `vulnerable_condition_detected` có artifact và giá trị `true`.
- [ ] `safe_condition_not_flagged` có artifact và giá trị `true`.
- [ ] Image, policy path và checksum khớp central tool lock.
- [ ] Artifact đã được làm sạch, không chứa secret hoặc sensitive payload.

Không đổi evidence thành `true` chỉ dựa trên prompt, nhận định hoặc việc không có finding. Validation của security rule/check không phải functional test case; không tạo hoặc chạy functional tests/test cases.

## Validator

```text
python3 .codex/skills/post-repair-security-scan/scripts/validate_support_approval.py docs/02-construction/implementation/<UC-ID>/sr-tool-support.json
```

Kết quả bắt buộc trước khi sinh Prompts A-F:

```json
{"status":"valid","uc_id":"<UC-ID>","requirements":<selected SR count>}
```

## Xác nhận của researcher

Chỉ điền phần này sau khi toàn bộ checklist và validator đều đạt:

```text
Tôi, <researcher>, đã xem toàn bộ mapping và validation evidence của <SR count> SR trong <UC-ID>. Tôi phê duyệt các mapping được liệt kê và cho phép cập nhật sr-tool-support.json sang status Approved. Không phê duyệt thay đổi source code hoặc chạy post-repair scan tại bước này.
```

- **Researcher:** `<stable researcher identifier>`
- **Approved at:** `<ISO-8601 timestamp>`
- **Validator evidence:** `<sanitized artifact path>`

## Phạm vi không được phê duyệt bởi gate này

- Không tự động sửa source/configuration từ tool finding.
- Không chạy post-repair scan trước khi audit/repair đạt terminal state.
- Không thay tool image/lock trong cùng comparison group.
- Không tuyên bố SR là `met` chỉ vì mapping được phê duyệt.
