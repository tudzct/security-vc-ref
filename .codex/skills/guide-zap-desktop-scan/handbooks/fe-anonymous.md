# Researcher handbook — FE anonymous

Mục tiêu: quét route và static asset công khai của `http://localhost:8080`, không đăng nhập và không active scan reverse-proxied API.

Prerequisite: hoàn thành [ZAP Desktop environment setup](environment-setup.md) trên installation hiện tại.

Nếu gặp lỗi, dừng và hỏi: `Tôi đang ở fe-anonymous bước N; đã làm ...; thực tế ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.` Chỉ gửi ảnh vùng UI không chứa token, credential hoặc traffic nhạy cảm.

1. Lưu persistent session vào run workspace và mở browser qua proxy ZAP tại `http://localhost:8080`.
   - Mong đợi: FE traffic xuất hiện trong History.
2. Tạo context `fe-anonymous`; include `http://localhost:8080.*`; exclude chính xác `http://localhost:8080/api(?:/.*)?`.
   - Mong đợi: cả `/api` và `/api/...` out of context; external browser origins không in scope.
3. Đi thủ công qua `/`, `/login`, `/register` mà không submit credential/form.
   - Mong đợi: public routes và assets xuất hiện trong Sites.
4. Right-click context → **Spider**; Starting Point `Context: fe-anonymous`, recurse bật.
   - Mong đợi: Spider hoàn thành và processed URL list có public seeds.
5. Chạy **AJAX Spider** hoặc **Client Spider** từ context bằng browser khả dụng như Edge.
   - Mong đợi: automated browser kết thúc mà không đăng nhập.
6. Chờ Passive Scan queue `0`; kiểm tra lại `/api` và external origins không in scope.
   - Mong đợi: chỉ public FE/static assets được bao phủ.
7. Active Scan từ context, không user, recurse bật, policy Medium/Medium.
   - Mong đợi: không có payload tới `/api`. Nếu có, stop ngay và hỏi AI kèm URL đã làm sạch cùng context regex.
8. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
   - Mong đợi: không task error.
9. Xuất **Traditional HTML Report** scope `fe-anonymous` vào raw report directory, mặc định không requests/responses.
   - Mong đợi: report được Git ignore.
10. Hoàn thiện receipt, ghi rõ authenticated UI, BE API và BOLA chưa được bao phủ.

Khi hoàn tất, quay lại AI với run ID và nói `fe-anonymous handbook done`.
