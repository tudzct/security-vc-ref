# Quy trình sử dụng dành cho sinh viên

## Bước 1 - Chuẩn bị use case

Đặt file Markdown vào `docs/01-inception/use-cases/`, ví dụ `uc-1-login.md`. Nội dung tối thiểu gồm tên UC, actor, luồng, yêu cầu nghiệp vụ và acceptance criteria.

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

