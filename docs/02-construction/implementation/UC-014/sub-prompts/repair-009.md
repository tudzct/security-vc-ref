# Repair-009 — Khoảng đệm hàng logo

UC-014 · RUN-UC014-001 · ui · ui_review
Parent: docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md
Fingerprint: history-header-logo-row-container-padding
Source trước: sha256:4527c039b4ae7e157f720f3d7663c2948e8f7b67d8539716d882bc659a0aa7da

Ảnh repair-008 cho thấy hàng logo bắt đầu tại x316 so với x300 trong Figma, ô tìm kiếm lệch tương ứng; CSS trước chỉ bỏ đệm của phần tử con, chưa bỏ đệm hàng logo. Bỏ đệm ngang desktop của đúng hàng này tại route lịch sử. Không đổi API, hành vi hoặc schema. Dựng/lint FE bằng Docker và đối chiếu ảnh, không tạo test case.
