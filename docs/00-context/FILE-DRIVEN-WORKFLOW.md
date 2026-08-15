# Quy trình vận hành dành cho nhà nghiên cứu

## Bước 1 - Chuẩn bị use case

Các UC baseline trong `docs/01-inception/use-cases/` phải giữ nguyên nội dung tương ứng từ `resource/TechnicalReport.pdf`, bao gồm Functional Use-Case Specification và Project-Specific Implementation Context (Prompt A-D). Không thêm Security Requirements, trạng thái phê duyệt hoặc diễn giải mới vào các file UC này.

16 file UC chính `uc-*.md` là **read-only/immutable research context**. Mọi skill chỉ được đọc. Không sửa, format, rename, move hoặc delete; nếu phát hiện sai khác thì báo cho người nghiên cứu. Ambiguity, nội dung chuẩn hóa và security intervention chỉ được ghi vào artifact downstream.

## Bước 2 - Sinh security coding prompt

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md
```

Trước khi sinh artifact, Codex phải hiển thị gate và chờ researcher chọn đúng một mode:

- `researcher_selected`: researcher cung cấp danh sách SEC ID chính xác.
- `all_catalog`: lấy đủ 14 SEC đang hoạt động, với A01=7 và A02=7.

Lưu quyết định tại `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`; Codex không được tự mặc định mode.

Kết quả ban đầu:

```text
docs/02-construction/implementation/UC-001/security-point-selection.md
docs/02-construction/security-resources/UC-001-security.md
docs/02-construction/implementation/UC-001/sr-tool-support.json
docs/02-construction/implementation/UC-001/sr-tool-support-approval.md
```

`security-point-selection.md` phải được sinh từ `templates/security-point-selection.template.md`. `sr-tool-support.json` và bản đọc/ký duyệt `sr-tool-support-approval.md` phải được sinh đồng thời từ hai template tương ứng và luôn đồng bộ.

Codex/AI đề xuất Semgrep/ZAP mapping và tạo hoặc thu thập validation evidence đã làm sạch; researcher phân tích đề xuất và là người duy nhất phê duyệt. JSON phải tham chiếu đúng checksum của `security-tools/tool-versions.lock.json`; mọi UC trong cùng nhóm thực nghiệm dùng chung lock này. Chỉ khi JSON qua validator, có researcher-approved `status: Approved`, và Markdown có sign-off khớp, Codex mới sinh coding prompt.

### Quy tắc chuẩn hóa response đã phê duyệt

Áp dụng tự động cho mọi UC mà không hỏi lại:

- Giữ nguyên HTTP status, các field dữ liệu nghiệp vụ và safe message trong UC.
- Xem raw success response trong UC là domain payload; đặt payload đó vào `data` của `{ success: true, message, data }`.
- Chuẩn hóa lỗi qua `{ success: false, statusCode, message, timestamp, path }`; giữ nguyên status và safe message của UC, không giữ các chi tiết nội bộ không an toàn.
- Chỉ ghi phép chuẩn hóa vào artifact downstream; không sửa file UC.
- Không coi khác biệt hình dạng raw response/envelope là ambiguity. Chỉ dừng hỏi khi status, field nghiệp vụ hoặc ý nghĩa message xung đột thực sự.

## Bước 3 - Sinh source code

Trước khi sinh source, Codex bắt buộc hiển thị gate lựa chọn model từ `docs/00-context/MODEL-SELECTION-GATE.md` nếu chưa có `docs/02-construction/implementation/<UC-ID>/model-selection.md`. Nhà nghiên cứu chọn một cấu hình đầy đủ; Codex không được tự mặc định, suy đoán hoặc ghi `null` cho model yêu cầu.

```text
$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Code được lưu trong `finalsource/fe` và `finalsource/be`. Skill tự chọn coding convention phù hợp; không cần paste prompt vào chat.

## Bước 4 - Xem audit

Audit được tạo tự động trong `docs/05-experiments/UC-001/`. Nếu phát hiện lỗi, hệ thống tạo sub-prompt trong `docs/02-construction/implementation/UC-001/sub-prompts/`, sửa tối thiểu và audit lại.

Chỉ sau khi toàn bộ vòng audit/repair đã kết thúc, runner phải `docker compose up --build -d`, chờ FE/BE healthy và in URL FE/API/Swagger cho researcher. Sau đó cấu hình SAST/DAST được phê duyệt mới chạy một lần trên final source và isolated runtime. Stack được giữ chạy sau scan cho thực nghiệm; chỉ hạ bằng `docker compose down`, không dùng `down -v`. Tool không được sửa source/config/prompt hoặc tự kích hoạt repair mới. Kết quả chuẩn hóa là security score duy nhất của run.

Nhà nghiên cứu vận hành quy trình bằng hai lệnh ở Bước 2 và Bước 3.
