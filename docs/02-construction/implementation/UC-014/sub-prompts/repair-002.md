# Repair-002 — Lint controller lịch sử

UC-014 · RUN-UC014-001 · technical · lint
Source trước: sha256:9ca2c7d692334c8fed2b86649a6437d6abf0d380e6247efbbac14a74f4b26e73
Bắt đầu: 2026-12-14T23:46:57.483+07:00 / 1797266817484
Model: gpt-6.1-terra high standard
Fingerprint: browsing-history-controller-eslint-unused-res-unsafe-status

Docker ESLint báo hai lỗi trong browsing-history.controller.ts: import Res không dùng và gọi getStatus qua Function chưa thu hẹp kiểu. Xóa import thừa, thu hẹp exception bằng HttpException để lấy status an toàn; giữ nguyên ánh xạ 401/503. Chạy lại build/lint trong Docker. Lỗi lint tracking.service.ts là lỗi ngoài UC-014, không sửa trong repair này. Không tạo hoặc chạy test case.
