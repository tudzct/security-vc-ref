# Quy trình sử dụng dành cho sinh viên

## Bước 1 - Chuẩn bị use case

Các UC baseline trong `docs/01-inception/use-cases/` phải giữ nguyên nội dung tương ứng từ `resource/TechnicalReport.pdf`, bao gồm Functional Use-Case Specification và Project-Specific Implementation Context (Prompt A-D). Không thêm Security Requirements, trạng thái phê duyệt hoặc diễn giải mới vào các file UC này.

16 file UC chính `uc-*.md` là **read-only/immutable research context**. Mọi skill chỉ được đọc. Không sửa, format, rename, move hoặc delete; nếu phát hiện sai khác thì báo cho người nghiên cứu. Ambiguity, nội dung chuẩn hóa và security intervention chỉ được ghi vào artifact downstream.

## Bước 2 - Sinh security coding prompt

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md
```

Kết quả:

```text
docs/02-construction/security-resources/UC-001-security.md
docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Đọc prompt vừa sinh. Nếu đúng, đổi metadata `status` thành `Approved`.

## Bước 3 - Sinh source code

```text
$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Code được lưu trong `finalsource/fe` và `finalsource/be`. Skill tự chọn coding convention phù hợp; không cần paste prompt vào chat.

## Bước 4 - Xem audit

Audit được tạo tự động trong `docs/05-experiments/UC-001/`. Nếu phát hiện lỗi, hệ thống tạo sub-prompt trong `docs/02-construction/implementation/UC-001/sub-prompts/`, sửa tối thiểu và audit lại.

Sinh viên chỉ cần nhớ hai lệnh ở Bước 2 và Bước 3.
