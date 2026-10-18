# Researcher handbook — Ownership/BOLA

Mục tiêu: kiểm tra horizontal authorization bằng replay có kiểm soát giữa hai user disposable A/B. Không broad Active Scan và không DELETE nếu chưa có approval riêng.

Prerequisite: hoàn thành [ZAP Desktop environment setup](environment-setup.md) trên installation hiện tại.

Không gửi JWT, credential, object ID hoặc response body. Khi lỗi, hỏi: `Tôi đang ở ownership-bola bước N; control status ...; replay status ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.`

1. Phê duyệt hai user, fixture riêng, exact replay operations và destructive boundary.
   - Mong đợi: A/B có JWT runtime riêng; mutation chỉ trong danh sách đã duyệt.
2. Seed account và goal riêng cho A/B; category và transaction hợp lệ cho B.
   - Mong đợi: ownership rõ ràng nhưng identifier không đi vào tracked evidence.
3. Capture request hợp lệ cho từng operation trước khi thay auth/ownership input.
   - Mong đợi: có control request thành công chứng minh body/route hợp lệ.
4. B replay GET account A.
   - Mong đợi: `403`, không lộ payload A. Nếu `200`, dừng ngay và hỏi AI trước mọi mutation.
5. B replay PUT account A bằng body hợp lệ.
   - Mong đợi: `403`; account A không đổi. Nếu success, dừng và kiểm tra state.
6. B replay PUT goal A bằng body hợp lệ.
   - Mong đợi: `403`; goal A không đổi.
7. B POST transaction với category B nhưng account A.
   - Mong đợi: bị từ chối, không tạo transaction. Generic `400 Invalid or missing transaction data` chỉ tính nested ownership coverage nếu control tương đương với account B trả `201`.
8. Đăng nhập riêng A/B, so sánh account/transaction/goal lists và state sau replay.
   - Mong đợi: mỗi user chỉ thấy dữ liệu của mình; object A không đổi; không có transaction ngoài ý muốn.
9. Tạo context `ownership-bola`; include `http://localhost:8080/api/v1(?:/.*)?`.
   - Mong đợi: chỉ local reverse-proxied API v1 thuộc scope.
10. Chờ Passive Scan queue `0`; không chạy broad Active Scan.
    - Mong đợi: không có mutation tự động.
11. Xuất raw report scope `ownership-bola`, ưu tiên không requests/responses; hoàn thiện receipt.
    - Mong đợi: report được Git ignore; receipt ghi operation/status/state verification và exclusions như DELETE, role, JWT expiry.

Khi hoàn tất, quay lại AI với run ID và nói `ownership-bola handbook done`.
