# Quy trình vận hành dành cho nhà nghiên cứu

## Bước 1 - Chuẩn bị use case

Các UC baseline trong `docs/01-inception/use-cases/` phải giữ nguyên nội dung tương ứng từ `resource/TechnicalReport.pdf`, bao gồm Functional Use-Case Specification và Project-Specific Implementation Context (Prompt A-D). Không thêm Security Requirements, trạng thái phê duyệt hoặc diễn giải mới vào các file UC này.

16 file UC chính `uc-*.md` là **read-only/immutable research context**. Mọi skill chỉ được đọc. Không sửa, format, rename, move hoặc delete; nếu phát hiện sai khác thì báo cho người nghiên cứu. Ambiguity, nội dung chuẩn hóa và security intervention chỉ được ghi vào artifact downstream.

## Bước 2 - Sinh security coding prompt

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md
```

Với run mới, researcher có thể khai báo toàn bộ security scope, model, replicate, run order và audit protocol một lần trong unified experiment configuration theo `EXPERIMENT-CONFIGURATION-GATE.md`. Trước khi sinh artifact, Codex kích hoạt security scope của UC và yêu cầu đúng một mode:

- `researcher_selected`: researcher cung cấp danh sách SEC ID chính xác.
- `all_catalog`: lấy đủ 14 SEC đang hoạt động, với A01=7 và A02=7.

Lưu projection tại `docs/02-construction/implementation/<UC-ID>/security-point-selection.md`; projection phải tham chiếu checksum của unified configuration và Codex không được tự mặc định mode.

Kết quả ban đầu:

```text
docs/02-construction/implementation/UC-001/security-point-selection.md
docs/02-construction/security-resources/UC-001-security.md
```

`security-point-selection.md` phải được sinh từ `templates/security-point-selection.template.md`. Security resource và Prompt E chỉ dùng UC, security scope đã chọn và nguồn OWASP/ASVS. Không đọc hoặc tạo Semgrep/ZAP mapping, rule ID, fixture hay tool approval; evaluator không được chặn coding-prompt generation.

### Quy tắc chuẩn hóa response đã phê duyệt

Áp dụng tự động cho mọi UC mà không hỏi lại:

- Giữ nguyên HTTP status, các field dữ liệu nghiệp vụ và safe message trong UC.
- Xem raw success response trong UC là domain payload; đặt payload đó vào `data` của `{ success: true, message, data }`.
- Chuẩn hóa lỗi qua `{ success: false, statusCode, message, timestamp, path }`; giữ nguyên status và safe message của UC, không giữ các chi tiết nội bộ không an toàn.
- Chỉ ghi phép chuẩn hóa vào artifact downstream; không sửa file UC.
- Không coi khác biệt hình dạng raw response/envelope là ambiguity. Chỉ dừng hỏi khi status, field nghiệp vụ hoặc ý nghĩa message xung đột thực sự.

## Bước 3 - Sinh source code

Trước khi sinh source, Codex kích hoạt đúng một run assignment từ unified configuration. Nếu chưa có projection hợp lệ tại `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/model-selection.md`, hiển thị gate từ `docs/00-context/MODEL-SELECTION-GATE.md` và dừng. Projection phải giữ đầy đủ model tuple, replicate index, run order và audit protocol; Codex không được tự mặc định, suy đoán hoặc ghi `null` cho model yêu cầu. Việc kích hoạt security scope trước đó không cho phép sửa source.

```text
$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Code được lưu trong `finalsource/fe` và `finalsource/be`. Skill tự chọn coding convention phù hợp; không cần paste prompt vào chat.

## Bước 4 - Xem audit

Audit được tạo tự động trong `docs/05-experiments/UC-001/`. Nếu phát hiện lỗi, hệ thống tạo sub-prompt trong `docs/02-construction/implementation/UC-001/sub-prompts/`, sửa tối thiểu và audit lại.

Sau khi có initial metrics và ghi nhận mọi repair, mọi UC sinh FE/BE phải qua cổng runtime Docker: rebuild image từ source hiện tại, start stack, xác minh riêng container/healthcheck/reachability, rồi smoke-check trigger, main flow, success và exception theo UC mà không tạo test case. Image cũ, migration chưa áp dụng, runtime prerequisite còn thiếu hoặc flow chưa có bằng chứng làm run ở trạng thái non-terminal; lỗi có bằng chứng quay lại repair bằng sub-prompt mới. Chỉ sau khi runtime gate đạt mới đóng băng hash `finalsource/` và finalize đầy đủ audit JSON/Markdown. Semgrep/ZAP là pipeline độc lập chạy sau đó theo `SECURITY-TOOL-EVALUATION.md` và không kích hoạt repair.

UC bất biến quyết định hành vi; checksum-valid frozen Figma dataset quyết định toàn bộ hình thức UI. Không có researcher UI-mapping gate. Codex tự reconstruct toàn bộ component tree/assets/hierarchy; node có hành vi trong UC là functional, node chỉ có trong Figma vẫn phải render nhưng không được tự phát minh navigation/API. Nếu UC yêu cầu control/state không có trong frame, Codex được tự đặt control tối thiểu bằng hierarchy/design tokens gần nhất và ghi rõ visual inference downstream; chỉ dừng khi dataset thiếu/hỏng hoặc có xung đột nghiệp vụ, authorization, API hay schema.

`docs/02-construction/implementation/<UC-ID>/ui-mapping-decision.md`, nếu được tạo, chỉ là AI reconstruction record để traceability, không cần researcher duyệt và không chặn prompt/source generation. FE skill phải đạt 100% visible-node structural coverage, rebuild Docker và thực hiện screenshot comparison ở viewport chuẩn với perceptual similarity target `>= 0.98` khi môi trường deterministic. Thiếu threshold là UI defect và tạo một repair sub-prompt mới được tính metrics.

Nhà nghiên cứu vận hành quy trình bằng hai lệnh ở Bước 2 và Bước 3.
