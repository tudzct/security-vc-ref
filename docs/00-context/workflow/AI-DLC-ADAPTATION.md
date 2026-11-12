# AI-DLC tối giản cho đề tài

## AI-DLC là gì?

Trong sản phẩm nghiên cứu này, AI-DLC là một quy trình có cấu trúc để AI chuyển yêu cầu thành source code và lưu lại bằng chứng đánh giá. Nhà nghiên cứu không cần áp dụng đầy đủ các vai trò, tài liệu và nghi thức của AI-DLC doanh nghiệp.

Quy trình nghiên cứu chỉ giữ bốn bước:

```text
1. USE CASE
   ↓
2. CODING PROMPT
   - gate chọn điểm: researcher_selected, ai_suggested_researcher_confirmed hoặc all_catalog
   - Prompts A-D: chức năng, giao diện, luồng và xử lý lỗi
   - chỉ Prompts A-D
   - security resource được đóng băng riêng và không đi vào context sinh source
   ↓ nhà nghiên cứu xem và phê duyệt
3. SOURCE CODE
   - kích hoạt run/model bắt buộc trước khi sửa source
   - finalsource/fe
   - finalsource/be
   ↓
4. SỬA LỖI VÀ ĐO LƯỜNG
   - đo kết quả lần sinh đầu
   - AI tự soạn và lưu chính xác repair prompt khi có lỗi technical/UI/flow
   - tối đa 10 repair; sau đó đóng vòng sửa
   - đánh giá security resource độc lập trên final source, không kích hoạt repair
```

Unified experiment configuration nằm phía trên quy trình và được nhập một lần. Logical gate 1 đóng băng security resource làm mẫu số đo hậu kỳ; logical gate 2 kích hoạt một `run_id` sau khi coding prompt/schema đã được duyệt. Security resource không được đưa vào context sinh hoặc sửa source.

## Bốn thành phần cốt lõi

### 1. Use case - đầu vào

Use case mô tả chức năng cần xây dựng: actor, điều kiện, luồng chính/ngoại lệ, input/output và acceptance criteria từ immutable 100ms Video Conferencing and Live Streaming UC baseline. Nhà nghiên cứu chỉ cần cung cấp file `uc-*.md`; không cần tự điền `BUSINESS_PROMPT_TEMPLATE` tham khảo.

### 2. Coding prompt - đặc tả cho AI sinh code

`$gen-coding-prompt <use-case.md>` tự đọc use case, project context, Google Sheets và Figma khi có liên kết. Skill đóng băng security resource theo lựa chọn `researcher_selected`, `ai_suggested_researcher_confirmed` hoặc `all_catalog`; với mode AI-suggested, chỉ danh sách SEC cuối cùng do researcher xác nhận mới được dùng. Coding prompt chỉ có A-D và không chứa đường dẫn, ID hay nội dung của resource đó.

### 3. Source code - kết quả sinh mã

Sau khi researcher đặt coding prompt ở trạng thái `Approved`, `$gen-source-code <coding-prompt.md>` sinh code vào `finalsource/` mà không đọc security resource. Researcher không paste prompt vào chat.

### 4. Repair và security measurement độc lập

Hệ thống lưu first-pass telemetry, rồi tự gọi `$bug-fixing-sub-prompt` cho lỗi technical/UI/flow có bằng chứng. Mỗi lần lưu nguyên văn prompt do AI tự soạn và cùng chia sẻ giới hạn tối đa 10 lần. Khi vòng sửa đã đóng, `$audit-generation-metrics` mới được đọc security resource để gán `met`, `unmet` hoặc `not_evaluable` cho final source theo `scoring_contract` của catalog CWE/MITRE (giống thực nghiệm chính, không có researcher exclusions). Kết quả này chỉ phục vụ đo lường, không được kích hoạt repair. Không tạo business-correctness metrics.

## Các điểm nhà nghiên cứu cần quyết định

1. Xác nhận unified experiment configuration; security scope được kích hoạt trước khi sinh security resource.
2. Phê duyệt coding prompt A-D trước khi sinh source code.
3. Quyết định khi yêu cầu còn mơ hồ hoặc repair phải thay đổi nghiệp vụ, authorization/ownership, public API, schema, destructive migration hay accepted residual risk; repair thông thường không cần duyệt.
4. Kích hoạt cấu hình model/replicate/run order đầy đủ của đúng run trước khi sinh source. Các assignment có thể được nhập một lần từ đầu nhưng chỉ run đang kích hoạt mới được phép sửa source.

## Những phần không sử dụng trong nghiên cứu

- Không chia vai trò BA, Tech Lead, Developer và Tester.
- Không tạo PRD/TAR bundle hoặc nhiều guard gate doanh nghiệp.
- Không có phase Operations độc lập.
- Không sinh hoặc chạy test case.
- Không yêu cầu nhà nghiên cứu copy/paste prompt thủ công.
