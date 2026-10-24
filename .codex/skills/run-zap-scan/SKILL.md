---
name: run-zap-scan
description: Chạy assessment bảo mật HTTP bằng MCP ZAP trên target đã được researcher cho phép; thu alert thật, phạm vi quét và giới hạn. Dùng khi researcher yêu cầu Run ZAP Scan hoặc quét product bằng MCP ZAP, không dùng cho quy trình hướng dẫn ZAP Desktop.
---

# Run ZAP Scan

Nhận URL/deployment hoặc đường dẫn source của product. Tự xác minh product, target HTTP(S), quyền quét, scope, trạng thái runtime và khả năng MCP ZAP hiện có. Đường dẫn source không tự xác định URL production. Nếu thiếu target hoặc quyền truy cập cần thiết, tiếp tục discovery chỉ đọc rồi hỏi đúng thông tin còn thiếu; không gửi traffic đến target chưa xác minh. Trong repo này, FE/BE/MySQL chạy theo Docker Compose hiện có; skill không thêm ZAP container, runner hay service vào repo.

## Thực hiện

1. Đọc `AGENTS.md` và giới hạn của product/scan được yêu cầu. Lập inventory route và nghiệp vụ chính từ UI/API/source hoặc schema sẵn có; chọn các track phù hợp (`fe-anonymous`, `be-anonymous`, `fe-authenticated`, `be-authenticated`). Chia lượt có giới hạn theo scope, khả năng tool và tài nguyên. BOLA/object ownership chỉ chạy khi researcher yêu cầu; đó là kiểm tra actor/object riêng, không được trình bày thành ZAP alert.
2. Dùng các tool `mcp__mcp_zap_server__*` đang kết nối. Xem schema và capability thực tế trước khi gọi. Nếu MCP ZAP chưa có, báo dependency cụ thể; không thay bằng kết luận dựa trên source hay health check. Chỉ dùng URL nằm trong target/scope đã xác minh. Không mở rộng egress, tắt TLS, sửa auth hoặc khởi động active scan ngoài quyền đã giao.
3. Với API, import OpenAPI/GraphQL/WSDL bằng `zap_target_import` khi có định nghĩa và review thông báo import; import không phải scan. Với web, dùng `zap_crawl_start`: `http` cho trang server-rendered, `client` cho SPA cần Client Spider; `browser` là AJAX Spider, không phải browser-auth. Theo dõi `zap_crawl_status` đến trạng thái kết thúc và đối chiếu request/route thực sự được ZAP quan sát. Một request mẫu hoặc crawl rỗng không chứng minh coverage.
4. Nếu cần xác thực, dùng profile do operator quản lý qua `zap_auth_session_prepare` rồi `zap_auth_session_validate`; xác minh đúng origin, actor và trạng thái đăng nhập. Browser profile đi với crawl `client`; form profile đi với crawl `http`/`auto`. Guided active scan với `zap_attack_start` hiện chỉ nhận form-login session; không tuyên bố đã active scan authenticated nếu chỉ crawl browser session. Theo dõi `zap_attack_status` đến terminal. Với mutation, dùng fixture/test account đúng scope và kiểm tra trạng thái sau thao tác; không replay khi kết quả mutation chưa rõ.
5. Đợi passive backlog bằng `zap_passive_scan_wait`; lấy `zap_findings_summary` rồi `zap_findings_details` cho từng nhóm đáng chú ý. Khi cần bàn giao, tạo report JSON giới hạn bằng `zap_report_generate({baseUrl, format:"json"})`, đọc lại bằng `zap_report_read` hoặc đủ các trang `zap_report_read_chunk`. Triage bằng request/response và ngữ cảnh product; giữ severity/confidence gốc, ghi riêng nhận định. Không suy zero alert thành an toàn.

## Bàn giao

Với assessment đầy đủ, lưu kết quả **ngoài Git** trong một folder local ổn định cho product: `ALERTS.json` (nhóm/instances và nguồn), `RUN.json` (target, track, route/method, thao tác đã chạy, coverage, gap/blocker) và `evidence/` (report/bằng chứng cần review). Không commit/upload raw report, credential hay evidence. Giữ nguyên raw artifact của mỗi run; không ghi đè hoặc sửa verdict lịch sử. Với yêu cầu hẹp như status, chỉ trả đúng phần được hỏi.

Trả lời tiếng Việt ngắn: số nhóm alert theo severity, route/kỹ thuật đã kiểm, phần chưa kiểm và ảnh hưởng của nó, rồi đường dẫn local tới kết quả nếu có. Phân biệt scan đã kết thúc với nhiệm vụ product đã đủ coverage; không gọi finding BOLA/direct-client là ZAP alert hoặc tự viết reviewer approval.
