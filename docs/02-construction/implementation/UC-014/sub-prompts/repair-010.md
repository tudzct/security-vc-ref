# Repair-010 — Căn lề điều hướng và breadcrumb

UC-014 · RUN-UC014-001 · ui · ui_review
Parent: docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md
Fingerprint: history-navigation-and-breadcrumb-container-padding
Source trước: sha256:1cfd186b6ed1c50abca8f7a80ae10b075b5b6253dde13c5fef8ed705e384d7d8

Ảnh repair-009: thanh điều hướng và breadcrumb bắt đầu lệch phải khoảng 16 px so với Figma do padding ngang của khung desktop. Bỏ riêng padding này tại route lịch sử, giữ padding trên màn hình nhỏ và giữ nguyên nội dung, chức năng, API và schema. Dựng/lint FE trong Docker, chụp và đo. Không tạo test case.
