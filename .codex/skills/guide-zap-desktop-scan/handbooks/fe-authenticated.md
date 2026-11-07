# Researcher handbook — FE authenticated

Mục tiêu: đánh giá authenticated UI qua Edge do ZAP mở và browser-managed JWT trên FE reverse proxy.

Prerequisite: hoàn thành [ZAP Desktop environment setup](environment-setup.md) trên installation hiện tại.

Không gửi token, credential, storage value hoặc sensitive response. Khi lỗi, hỏi: `Tôi đang ở fe-authenticated bước N; UI/status thực tế ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.`

1. Phê duyệt FE target, user/fixture disposable, JWT lifetime và việc Active Scan có thể chạm reverse-proxied `/api`.
   - Mong đợi: nếu API overlap chưa được duyệt, chỉ manual discovery + Passive Scan và ghi Active Scan blocked.
2. Quick Start → **Manual Explore** tại `http://localhost:8080/login`, Edge, HUD tắt.
   - Mong đợi: browser qua ZAP và History có FE traffic.
3. Login bằng user disposable; ưu tiên tắt **Keep me signed in**.
   - Mong đợi: UI có Logout; protected `/api/v1` trả `200`; chỉ xác nhận Authorization header hiện diện, không xem/gửi value.
4. Tạo context `fe-authenticated`, include `http://localhost:8080.*`.
   - Mong đợi: authenticated FE traffic thuộc context.
5. Đi qua các trang Clicon authenticated thuộc phạm vi active run, ví dụ Profile, Addresses, Wishlist, Checkout, Order History hoặc Order Details.
   - Mong đợi: operation browser hợp lệ trả `200/304`; reverse-proxied API không được tính lại là BE coverage.
6. Không tuyên bố authenticated AJAX Spider: browser mới không kế thừa storage và context không có ZAP user.
   - Mong đợi: limitation được ghi thay vì copy JWT.
7. Active Scan từ context, không ZAP user, recurse bật, policy Medium/Medium, chỉ khi API overlap đã được phê duyệt.
   - Mong đợi: URL filter ZAP 2.17.0 được coi là advisory; stop nếu traffic vượt approved scope.
8. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
   - Mong đợi: task kết thúc và API overlap được ghi nhận.
9. Logout rồi mở protected page.
   - Mong đợi: token bị xóa, protected request `401`, điều hướng `/login`. Nếu reload vẫn truy cập API nhưng UI hiện Login, ghi state-hydration defect.
10. Xuất **Traditional HTML Report** scope `fe-authenticated`, mặc định không requests/responses; hoàn thiện receipt.
    - Mong đợi: receipt có storage, navigation, logout, API overlap, reload và expiry limitation; raw report được Git ignore.

Khi hoàn tất, quay lại AI với run ID và nói `fe-authenticated handbook done`.
