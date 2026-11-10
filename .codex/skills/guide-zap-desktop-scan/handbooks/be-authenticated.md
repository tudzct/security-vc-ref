# Researcher handbook — BE authenticated

Mục tiêu: quét `/api/v1` bằng ZAP-managed JSON login và Bearer JWT với user/fixture disposable.

Prerequisite: hoàn thành [ZAP Desktop environment setup](environment-setup.md) trên installation hiện tại.

Không gửi AI credential, JWT, Authorization header, object ID hoặc business body. Khi lỗi, hỏi: `Tôi đang ở be-authenticated bước N; status đã làm sạch là ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.`

1. Phê duyệt user disposable, account/category/transaction/goal fixture, JWT lifetime và mutation được phép.
   - Mong đợi: secret chỉ tồn tại runtime; destructive action không được tự suy diễn.
2. Import `http://localhost:3000/docs-json` không context/user/auth header; tạo `be-authenticated` từ `/api/v1` với include `http://localhost:3000/api/v1(?:/.*)?`.
   - Mong đợi: `/api/auth`, `/docs*`, `/docs-json`, `/api/health` ngoài context.
3. Qua browser proxied, tạo user và fixture fake hợp lệ.
   - Mong đợi: có account, category, transaction, goal dùng cho valid requests.
4. Cấu hình JSON authentication: login `http://localhost:3000/api/auth/login`; POST `{"email":"{%username%}","password":"{%password%}"}`; parameters `email`/`password`.
   - Mong đợi: Authentication POST thành công; GET 404 trước POST có thể là ZAP probe vô hại.
5. Đặt logged-in regex `\Q"success":true\E`; logged-out regex `\Q"statusCode":401\E`.
   - Mong đợi: ZAP phân biệt được auth state qua response.
6. Chọn Header Based Session Management: `Authorization: Bearer {%json:data.accessToken%}`.
   - Mong đợi: token được trích xuất runtime, không copy thủ công vào evidence.
7. Tạo và enable ZAP user dưới `be-authenticated`, nhập credential trực tiếp trong ZAP.
   - Mong đợi: user chọn được trong Spider/Active Scan. Nếu trống, kiểm tra có tạo nhầm dưới Default Context.
8. Nếu không có Authentication Tester, Spider từ context với user; xác nhận History có Authentication POST thành công.
   - Mong đợi: processed seeds không được dùng một mình để chứng minh auth.
9. Chọn Forced User, bật Forced User Mode tạm thời; resend các Clicon authenticated endpoint đã ghi nhận cho active run và xác minh expected success status.
   - Mong đợi: cả hai trả `200` không cần thêm Authorization thủ công. Sau đó tắt Forced User Mode.
10. Active Scan từ context, chọn đúng ZAP user, recurse bật, policy Medium/Medium.
    - Mong đợi: authenticated messages có success responses thay vì toàn bộ `401`.
11. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
    - Mong đợi: placeholder `400/404` không được tính business-valid coverage.
12. Xuất raw report scope `be-authenticated`, ưu tiên template không requests/responses; hoàn thiện receipt chỉ với valid authenticated operations.
    - Mong đợi: report nhạy cảm được Git ignore và receipt không chứa secret/identifier.

Khi hoàn tất, quay lại AI với run ID và nói `be-authenticated handbook done`.
