# Researcher handbook — ZAP Desktop environment setup

Mục tiêu: chuẩn hóa một ZAP Desktop installation trước khi chạy bất kỳ track nào. Chỉ cần làm lại khi ZAP core, add-ons, proxy, browser/WebDriver hoặc scan policy thay đổi.

Đây là setup ZAP Desktop; không cài hoặc chạy ZAP bằng Docker. Docker Compose của repository chỉ chạy FE/BE/MySQL. Active Scan là một cuộc tấn công và chỉ được chạy với target đã được phê duyệt.

Nếu một bước sai, dừng và hỏi: `Tôi đang ở environment setup bước N; đã làm ...; thực tế ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.` Chỉ gửi ảnh UI không chứa credential, token, cookie, session identifier hoặc request/response nhạy cảm.

## 1. Cài và mở ZAP Desktop

1. Cài ZAP Desktop từ [trang Getting Started chính thức](https://www.zaproxy.org/getting-started/) cho hệ điều hành hiện tại.
   - Mong đợi: ZAP Desktop mở được. Bản cài macOS đã kèm Java phù hợp; Windows/Linux/Cross-Platform cần Java 17+ theo hướng dẫn chính thức.
2. Mở **Help → About** hoặc **Help → Support Info** và ghi ZAP core version không nhạy cảm.
   - Mong đợi: core version được ghi vào run receipt/inventory; flow hiện đã forward-test với ZAP 2.17.0.

## 2. Chuẩn hóa add-ons

1. Mở **Manage Add-ons → Installed**, chọn **Check for Updates**, cập nhật core/add-ons release đang cài.
   - Mong đợi: không còn update pending trước khi đóng băng inventory. Không tự cài Alpha/Beta; nếu cài thì phải được researcher phê duyệt và ghi limitation vì coverage thay đổi.
2. Trong **Installed/Marketplace**, xác nhận các capability cần cho track dự kiến:
   - Common: Passive Scanner Rules, Active Scanner Rules, Report Generation.
   - BE/OpenAPI: OpenAPI Support.
   - FE browser discovery: Selenium và Client Spider; AJAX Spider chỉ dùng khi flow yêu cầu hoặc Client Spider không phù hợp.
   - Authenticated BE: Authentication Helper để có Authentication Tester/Header Based Session Management khi khả dụng.
   - Mong đợi: các menu tương ứng xuất hiện: OpenAPI import, Generate Report, browser launch/spider và authentication/session options cần dùng.
3. Ghi ZAP core/add-on names và versions vào sanitized inventory; không chụp traffic hoặc secret.
   - Mong đợi: inventory đủ để researcher khác giải thích khác biệt coverage giữa các run.

## 3. Cấu hình proxy và browser

1. Mở **Tools → Options → Network → Local Servers/Proxies**.
2. Đặt Main Proxy là `127.0.0.1:8090` khi FE đang dùng `8080`; nếu chọn cổng khác, ghi nhất quán vào receipt.
   - Mong đợi: ZAP không xung đột FE và chỉ bind local interface.
3. Từ **Quick Start → Manual Explore**, mở một browser khả dụng như Edge tại local FE hoặc BE health URL.
   - Mong đợi: request xuất hiện trong History/Sites. Browser do ZAP mở được cấu hình proxy tự động và phù hợp hơn browser profile bên ngoài.
4. Nếu browser không mở, kiểm tra **Tools → Options → Selenium** để xác nhận browser binary/WebDriver.
   - Mong đợi: browser và driver tương thích; không tự tải driver từ nguồn không được phê duyệt.

## 4. Tạo scan policy dùng chung

1. Mở **Analyse → Scan Policy Manager**. Cũng có thể mở bằng nút Scan Policy Manager tại toolbar hoặc Active Scan tab.
2. Nếu `VIBE-DEFAULT-RELEASE` chưa tồn tại, chọn **Add**.
3. Đặt policy name `VIBE-DEFAULT-RELEASE`.
4. Đặt **Default Alert Threshold = Medium** và **Default Attack Strength = Medium**.
5. Giữ các Release active scan rules đã cài ở trạng thái enabled/default. Không bật Alpha/Beta hoặc chỉnh riêng category/rule nếu chưa được phê duyệt; nếu chỉnh, ghi deviation trong receipt.
6. Lưu policy, mở lại bằng **Modify** và xác nhận name, threshold, strength.
   - Mong đợi: `VIBE-DEFAULT-RELEASE` chọn được khi mở Active Scan. Nếu Scope selector bị khóa trên ZAP 2.17.0, chọn effective policy trong tab **Policy** của Active Scan và ghi limitation.

Threshold điều khiển mức nhạy khi báo potential vulnerability; strength điều khiển số lượng attack. Medium/Medium là baseline nghiên cứu của repository, không phải mặc định bắt buộc của ZAP hoặc bằng chứng ứng dụng an toàn.

## 5. Xác nhận local runtime và evidence safety

1. Xác nhận FE/BE/MySQL chạy bằng `finalsource/compose.yaml`; không fallback native runtime.
   - Mong đợi: FE `http://localhost:8080`, OpenAPI `http://localhost:3000/docs-json`, BE API `http://localhost:3000/api/**` truy cập được theo track.
2. Xác nhận `security-tools/zap-desktop/runs/*/raw/` được Git ignore.
   - Mong đợi: raw session/report không được commit; chỉ sanitized receipt/inventory được theo dõi mặc định.
3. Không lưu password, JWT, cookie, Authorization header, số tài khoản đầy đủ hoặc sensitive body vào chat, screenshot, receipt hoặc tracked report.

## Readiness result

Environment là `READY` khi:

- ZAP Desktop mở được và core version đã ghi nhận;
- add-ons/capabilities của track hiện diện và không còn update pending;
- local proxy không xung đột và browser launch tạo History traffic;
- `VIBE-DEFAULT-RELEASE` tồn tại với Medium/Medium;
- Compose target healthy và raw evidence được Git ignore.

Khi hoàn tất, quay lại AI và nói `ZAP environment handbook done`, kèm core version và mọi approved add-on/policy deviation nhưng không kèm secret. Sau đó mới mở handbook của track.
