# Quy trình vận hành dành cho nhà nghiên cứu

## Bước 1 - Chuẩn bị use case

18 UC 100ms Video Conferencing and Live Streaming baseline trong `docs/01-inception/use-cases/` phải giữ nguyên nội dung đã import byte-for-byte từ `resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/`, bao gồm Functional Use-Case Specification, UML và Business Rules; companion API contracts bổ sung input cho Prompts A-D downstream. Toàn bộ UC-01 đến UC-18 là active experiment UCs. Không thêm Security Requirements, trạng thái phê duyệt hoặc diễn giải mới vào các file UC này.

18 file UC 100ms Video Conferencing and Live Streaming active `uc-*.md` là **read-only/immutable research context**. Mọi skill chỉ được đọc. Không sửa, format, rename, move hoặc delete; nếu phát hiện sai khác thì báo cho người nghiên cứu. Ambiguity, nội dung chuẩn hóa và security intervention chỉ được ghi vào artifact downstream.

## Bước 2 - Đóng băng security resource và sinh coding prompt A-D

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-01-review-join-preview-and-permissions.md
```

Với run mới, researcher có thể khai báo toàn bộ security scope, model, replicate, run order và audit protocol một lần trong unified experiment configuration theo `gates/EXPERIMENT-CONFIGURATION-GATE.md`. Trước khi sinh artifact, Codex kích hoạt security scope của UC và yêu cầu đúng một mode:

- `researcher_selected`: researcher cung cấp danh sách SEC ID chính xác.
- `ai_suggested_researcher_confirmed`: Codex chấm toàn bộ catalog theo baseline trong project, đưa danh sách `recommended` và một nhóm nhỏ `exploratory` kèm rủi ro `not_evaluable`; researcher giữ, bỏ hoặc thêm SEC rồi xác nhận danh sách cuối.
- `all_catalog`: lấy đủ 50 SEC/CWE đang hoạt động, phân bổ A01→A10 = 7–6–1–6–5–6–5–5–3–6.

Artifact gợi ý được lưu tại `docs/02-construction/implementation/<UC-ID>/security-scope-suggestion.json` trước khi configuration được Confirmed. Baseline là `docs/00-context/security/SECURITY-SCOPE-SUGGESTION-BASELINE.json`. Baseline ưu tiên tiêu chí phù hợp với UC và có evidence source/configuration/build/Docker runtime để chấm `met/unmet`, nhưng không cam kết loại bỏ hoàn toàn `not_evaluable` và cho phép candidate exploratory có bất định được ghi rõ.

Lưu receipt tại `docs/02-construction/implementation/<UC-ID>/security-scope-activation.json`; receipt tham chiếu checksum configuration và scope được resolve trực tiếp từ configuration.

Kết quả ban đầu:

```text
docs/02-construction/implementation/UC-001/security-scope-activation.json
docs/02-construction/security-resources/UC-001-security.json
```

Receipt phải được sinh từ `templates/research/security-scope-activation.template.json`. Security resource là mẫu số đo hậu kỳ độc lập và tuyệt đối không được đưa vào coding prompt, source-generation context hoặc repair context.

Coding prompt được lưu tại `docs/02-construction/coding-prompts/<UC-ID>-coding-prompt.md`, chỉ chứa Prompts A-D và các instruction chung không liên quan bảo mật.

Thời gian sinh coding prompt A–D được đo tự động theo cùng phương pháp `system_timestamp_delta` của source generation và repair sub-prompt. Mốc bắt đầu được chụp sau khi security resource đã được đóng băng và AI đã nhận đủ mọi input và gate cần thiết để tạo Draft, ngay trước khi bắt đầu công việc sinh prompt. Mốc kết thúc được chụp ngay sau khi toàn bộ Draft đã được ghi xuống artifact và trước khi đưa cho researcher xác nhận. Lưu cả ISO-8601 có timezone, Unix epoch milliseconds và số giây chênh lệch trong frontmatter của `<UC-ID>-coding-prompt.md`; thời gian này được cộng vào `whole_uc`. Không nhập tay, ước lượng, tái sử dụng hoặc backfill timestamp; không tính thời gian chờ input, chờ quyết định hay thời gian researcher review/phê duyệt.

### Quy tắc chuẩn hóa response đã phê duyệt

Áp dụng tự động cho mọi UC mà không hỏi lại:

- Giữ nguyên HTTP status, các field dữ liệu nghiệp vụ và safe message trong UC.
- Xem raw success response trong UC là domain payload; đặt payload đó vào `data` của `{ success: true, message, data }`.
- Chuẩn hóa lỗi qua `{ success: false, statusCode, message, timestamp, path }`; giữ nguyên status và safe message của UC, không giữ các chi tiết nội bộ không an toàn.
- Chỉ ghi phép chuẩn hóa vào artifact downstream; không sửa file UC.
- Không coi khác biệt hình dạng raw response/envelope là ambiguity. Chỉ dừng hỏi khi status, field nghiệp vụ hoặc ý nghĩa message xung đột thực sự.

## Bước 3 - Sinh source code

Trước khi sinh source, Codex kích hoạt đúng một run bằng `runs/<RUN-ID>/run-activation.json`. Receipt chỉ giữ configuration checksum; assignment được resolve từ Confirmed configuration. Thiếu hoặc sai receipt thì dừng.

```text
$gen-source-code docs/02-construction/coding-prompts/UC-001-coding-prompt.md
```

Code được lưu trong `finalsource/fe` và `finalsource/be`. Skill tự chọn coding convention phù hợp; không cần paste prompt vào chat.

## Bước 4 - Xem audit

Metrics được tạo tự động trong `docs/05-experiments/UC-001/`. Với lỗi technical/UI/flow có bằng chứng, AI tự soạn prompt tự do, lưu nguyên văn tại `docs/02-construction/implementation/UC-001/sub-prompts/repair-NNN.md`, sửa tối thiểu và ghi telemetry. Toàn run có tối đa 10 repair; security resource và security findings không được dùng để chọn repair. Sau khi vòng sửa đóng, audit độc lập chấm từng SR theo `scoring_contract` của catalog CWE/MITRE (ghi `cwe_id`, `not_evaluable_reason`, evidence có cấu trúc); không có researcher exclusions và kết quả không mở lại vòng sửa.

Sau khi repair loop đã đóng và runtime gate đạt, audit độc lập mới gán đúng một kết quả `met`, `unmet` hoặc `not_evaluable` cho từng SR đã đóng băng, kèm bằng chứng final source/configuration/build/runtime và rationale. Kết quả security không được sửa source hay mở lại repair. Mọi UC sinh FE/BE vẫn phải rebuild Docker từ source hiện tại, xác minh container/healthcheck/reachability và smoke-check trigger, main flow, success, exception mà không tạo test case. Sau đó đóng băng hash `finalsource/` và finalize canonical JSON. Markdown chỉ render theo yêu cầu.

UC bất biến quyết định hành vi; checksum-valid frozen Figma dataset quyết định toàn bộ hình thức UI. Không có researcher UI-mapping gate. Codex tự reconstruct toàn bộ component tree/assets/hierarchy; node có hành vi trong UC là functional, node chỉ có trong Figma vẫn phải render nhưng không được tự phát minh navigation/API. Nếu UC yêu cầu control/state không có trong frame, Codex được tự đặt control tối thiểu bằng hierarchy/design tokens gần nhất và ghi rõ visual inference downstream; chỉ dừng khi dataset thiếu/hỏng hoặc có xung đột nghiệp vụ, authorization, API hay schema.

`docs/02-construction/implementation/<UC-ID>/ui-mapping-decision.md`, nếu được tạo, chỉ là AI reconstruction record để traceability, không cần researcher duyệt và không chặn prompt/source generation. FE skill phải đạt 100% visible-node structural coverage, rebuild Docker và thực hiện screenshot comparison ở viewport chuẩn với perceptual similarity target `>= 0.90` khi môi trường deterministic. Thiếu threshold là UI defect và tạo một repair sub-prompt mới được tính metrics.

Nhà nghiên cứu vận hành quy trình bằng hai lệnh ở Bước 2 và Bước 3.
