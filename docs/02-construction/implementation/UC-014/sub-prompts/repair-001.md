# Repair-001 — Xử lý phiên hết hạn khi ghi lịch sử

UC-014 · RUN-UC014-001 · security · security_review
Parent: docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md
SR: SR-UC-014-A10-01
Fingerprint: product-history-401-swallowed
Source trước: sha256:c5ee0b9d7dadd235b9eadc4d859698a5fd77e72b2e240d8af0952fb08f8cc7a4
Thời điểm bắt đầu: 2026-12-14T23:42:25.536+07:00 / 1797266545536
Model: gpt-6.1-terra · high · standard

Bằng chứng: ProductDetailPage.tsx bỏ qua mọi lỗi từ currentSession và recordHistoryView trong cùng catch, bao gồm 401. UC E.2 yêu cầu dừng ghi nhận và xóa trạng thái tài khoản hết hạn nhưng vẫn giữ trang sản phẩm công khai.

Kiểm tra mô hình trạng thái phiên hiện hữu và sửa nhánh 401 nhỏ nhất để bỏ tham chiếu phiên cục bộ, ngừng request của lượt hiện tại. Giữ trang sản phẩm có thể sử dụng, không retry và không thêm API hoặc thay đổi schema. Chạy build FE trong Docker; không tạo hoặc chạy test case.
