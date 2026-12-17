# Repair-006 — Căn chỉnh ô sản phẩm theo Figma

UC-014 · RUN-UC014-001 · ui · ui_review

Parent: docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md
Fingerprint: history-product-grid-extra-outer-border-and-low-content
Source trước: sha256:1461d614fa688855812e3916ea9ed42884eda87ba80ef86fa02bd8b9d7650a90

Ảnh repair-005 đo SSIM 0,8531 trên vùng 1921 × 900; ô sản phẩm xuất hiện đường viền bao ngoài không có trong Figma và ảnh, đánh giá nằm thấp hơn khoảng 13–16 px. Điều chỉnh riêng lưới lịch sử và chiều cao vùng ảnh. Không thay đổi hành vi, API, schema hoặc yêu cầu bảo mật. Dựng và lint FE trong Docker, kiểm tra lại bằng trình duyệt tích hợp; không tạo test case.
