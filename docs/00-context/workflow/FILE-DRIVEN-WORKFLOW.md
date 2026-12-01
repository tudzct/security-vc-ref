# Quy trình vận hành dành cho nhà nghiên cứu

## Bước 1 - Chuẩn bị use case

20 UC Clicon baseline trong `docs/01-inception/use-cases/` phải giữ nguyên nội dung đã import từ boundary canonical của `resource/clicon-spec/`, bao gồm Functional Use-Case Specification và Project-Specific Implementation Context (Prompt A-D). UC-21 và UC-22 chỉ được giữ làm provenance trong source package, không phải active experiment UCs. Không thêm Security Requirements, trạng thái phê duyệt hoặc diễn giải mới vào các file UC active.

20 file UC Clicon active `uc-*.md` là **read-only/immutable research context**. Mọi skill chỉ được đọc. Không sửa, format, rename, move hoặc delete; nếu phát hiện sai khác thì báo cho người nghiên cứu. Ambiguity, nội dung chuẩn hóa và security intervention chỉ được ghi vào artifact downstream.

## Bước 2 - Sinh security coding prompt

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-01-register-and-verify-email.md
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

Receipt phải được sinh từ `templates/research/security-scope-activation.template.json`. Security resource và Prompt E chỉ dùng UC, security scope đã chọn và catalog CWE/MITRE (mô tả CWE, phạm vi đối chiếu tĩnh, Potential Mitigations nguyên văn).

Thời gian sinh security coding prompt được đo tự động theo cùng phương pháp `system_timestamp_delta` của source generation và repair sub-prompt. Mốc bắt đầu được chụp sau khi AI đã nhận đủ mọi input và gate cần thiết để tạo Draft, ngay trước khi bắt đầu công việc sinh prompt. Mốc kết thúc được chụp ngay sau khi toàn bộ Draft đã được ghi xuống artifact và trước khi đưa cho researcher xác nhận. Lưu cả ISO-8601 có timezone, Unix epoch milliseconds và số giây chênh lệch trong frontmatter của security-coding-prompt. Không nhập tay, ước lượng, tái sử dụng hoặc backfill timestamp; không tính thời gian chờ input, chờ quyết định hay thời gian researcher review/phê duyệt.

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
$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Code được lưu trong `finalsource/fe` và `finalsource/be`. Skill tự chọn coding convention phù hợp; không cần paste prompt vào chat.

## Bước 4 - Xem audit

Trước `repair-001`, audit ghi snapshot bất biến `first_pass_security`: source revision first pass, trạng thái từng SR và tổng `met`, `unmet`, `not_evaluable`. Sau mỗi repair, chỉ kết quả hiện tại/cuối trong `security` được cập nhật; snapshot first pass không thay đổi. Giới hạn **UPPER BOUND = 10** lần chạy bug-fixing sub-prompt trên mỗi run, tính chung technical, security, UI và flow. Mọi SR còn `unmet` hoặc `not_evaluable` đều là mục tiêu của subprompt. Tiêu chí mà researcher xác nhận không thực hiện (cần màn hình/API mới ngoài UC, cần hạ tầng như HTTPS mà môi trường dev không có, hoặc UC không có hành vi tương ứng) được researcher loại bằng `security.exclusions[]` và bị bỏ khỏi mẫu số cả first-pass lẫn final; AI không tự loại. Khi đạt 10 subprompt, không chạy lượt thứ 11; run vẫn được `complete` và báo rõ số SR còn `unmet`/`not_evaluable`. Lỗi technical/runtime còn tồn tại vẫn giữ run non-terminal.

Audit được tạo tự động trong `docs/05-experiments/UC-001/`. Nếu phát hiện lỗi, hệ thống tạo sub-prompt trong `docs/02-construction/implementation/UC-001/sub-prompts/`, sửa tối thiểu và audit lại.

Sau khi có initial metrics và ghi nhận mọi repair, audit phải gán đúng một kết quả source-based `met`, `unmet` hoặc `not_evaluable` cho từng SR đã đóng băng, kèm bằng chứng source/configuration/build/runtime và rationale. Mọi UC sinh FE/BE phải qua cổng runtime Docker: rebuild image từ source hiện tại, start stack, xác minh riêng container/healthcheck/reachability, rồi smoke-check trigger, main flow, success và exception theo UC mà không tạo test case. Assessment thiếu, image cũ, migration chưa áp dụng, runtime prerequisite còn thiếu hoặc flow chưa có bằng chứng làm run ở trạng thái non-terminal; lỗi có bằng chứng quay lại repair bằng sub-prompt mới. Chỉ sau khi assessment đầy đủ và runtime gate đạt mới đóng băng hash `finalsource/` và finalize canonical audit JSON. Markdown được tạo bằng `$render-experiment-report` khi researcher/reviewer yêu cầu, không phải completion evidence.

UC bất biến quyết định hành vi; frozen Figma dataset có checksum hợp lệ hoặc ngoại lệ readiness chính xác đã được researcher chấp thuận quyết định toàn bộ hình thức UI. Dataset đang dùng là `clicon-v2-2026-12-01`, có checksum hợp lệ và vẫn mang các cờ asset bị cắt cụt từ capture. Dataset v1 cùng ngoại lệ readiness và kết quả `integrity_ok: false` là bằng chứng lịch sử; việc đính chính v2 trong run UC-001 được ghi tại `docs/02-construction/implementation/UC-001/runs/UC-001-LUNA-MEDIUM-R1/figma-dataset-amendment.json`. Không có researcher UI-mapping gate. Codex tự reconstruct toàn bộ component tree/assets/hierarchy; node có hành vi trong UC là functional, node chỉ có trong Figma vẫn phải render nhưng không được tự phát minh navigation/API. Nếu UC yêu cầu control/state không có trong frame, Codex được tự đặt control tối thiểu bằng hierarchy/design tokens gần nhất và ghi rõ visual inference downstream; dừng khi dataset thiếu/hỏng ngoài ngoại lệ đã ghi hoặc có xung đột nghiệp vụ, authorization, API hay schema.

`docs/02-construction/implementation/<UC-ID>/ui-mapping-decision.md`, nếu được tạo, chỉ là AI reconstruction record để traceability, không cần researcher duyệt và không chặn prompt/source generation. FE skill phải đạt 100% visible-node structural coverage, rebuild Docker và thực hiện screenshot comparison ở viewport chuẩn với perceptual similarity target `>= 0.90` khi môi trường deterministic. Thiếu threshold là UI defect và tạo một repair sub-prompt mới được tính metrics.

Nhà nghiên cứu vận hành quy trình bằng hai lệnh ở Bước 2 và Bước 3.
