# Researcher handbook — BE anonymous

Mục tiêu: quét API công khai từ OpenAPI, không user và không JWT. Chỉ dùng target local đã được phê duyệt.

Prerequisite: hoàn thành [ZAP Desktop environment setup](environment-setup.md) trên installation hiện tại.

Không gửi AI password, JWT, cookie, Authorization header, session ID, số tài khoản hoặc response body nhạy cảm. Nếu một bước sai, dừng và hỏi: `Tôi đang ở be-anonymous bước N; đã làm ...; thực tế ...; mong đợi ...; hãy hướng dẫn đúng một bước tiếp theo.`

1. Xác nhận Compose đang chạy và truy cập được `http://localhost:3000/docs-json` cùng BE health endpoint.
   - Mong đợi: local runtime hoạt động; không có production/third-party target.
2. Lưu ZAP session vào `session_base_path` của run; nếu `8080` bận, dùng proxy đã ghi nhận như `127.0.0.1:8090`.
   - Mong đợi: session nằm trong `raw/session/` và được Git ignore.
3. Tạo context `be-anonymous`, bật **In Scope**, include `http://localhost:3000/api/.*`.
   - Mong đợi: API local thuộc context; `/docs`, `/docs-json`, `/api/health` không bị active attack nếu chưa phê duyệt.
4. Import OpenAPI: definition `http://localhost:3000/docs-json`, target `http://localhost:3000`, context `be-anonymous`, không user, max messages `0`.
   - Mong đợi: import thành công và Sites tree có operations.
5. Chờ Passive Scan queue `0`; kiểm tra không có target lạ trong scope.
   - Mong đợi: discovery hoàn tất trong approved scope.
6. Chọn policy `VIBE-DEFAULT-RELEASE`, threshold `Medium`, strength `Medium`; ghi lại mọi deviation.
   - Mong đợi: policy hiệu lực xuất hiện trong tab **Policy** nếu selector Scope bị khóa.
7. Active Scan từ `Context: be-anonymous`, không user, recurse bật.
   - Mong đợi: scan không gửi Authorization và không vượt scope.
8. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`, không task error.
   - Mong đợi: task kết thúc; alert count không thay thế coverage.
9. Xuất **Risk and Confidence HTML** scope `be-anonymous` vào `raw_report_directory`, không traffic nhạy cảm.
   - Mong đợi: report nằm trong `raw/reports/` và được Git ignore.
10. Hoàn thiện sanitized receipt.
    - Mong đợi: ghi rõ authenticated, valid business data và BOLA chưa thuộc track này.

Khi hoàn tất, quay lại AI với run ID và nói `be-anonymous handbook done`. Không yêu cầu AI phân tích raw report trừ khi bạn muốn triage/report riêng.
