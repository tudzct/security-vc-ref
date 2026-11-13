# repair-003 — Khôi phục hình học dọc của màn Track Order Details

Bạn đang sửa đúng một lỗi UI có bằng chứng trong source UC-008 dưới `finalsource/`.

## Bằng chứng trước sửa

- Frozen frame: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/418-11361/screenshot.png`, viewport tự nhiên `1920x1704`.
- Runtime evidence với timeline 6 sự kiện hợp lệ: `docs/05-experiments/UC-008/evidence/track-order-details-full-1920x1704.png`.
- Normalized pixel similarity hiện tại: `0.899310`, thấp hơn target bắt buộc `0.90` đúng `0.000690`.
- Khác biệt chính quan sát được: hàng riêng chứa `REFRESH TRACKING` và `TRACK ANOTHER ORDER` cùng vùng feedback làm card cao thêm khoảng 150 px, đẩy footer xuống dưới frame. Hai control này là hành vi UC bắt buộc nên không được xóa.

## Mục tiêu duy nhất

Giữ nguyên đầy đủ hành vi refresh, track-another, loading/feedback và accessibility, nhưng bố trí hai control cùng feedback gọn trong vùng summary/header hiện hữu của card (hoặc cách tương đương không tạo thêm một dải dọc lớn), để khôi phục chiều cao card/footer gần frozen frame và đưa similarity lên ít nhất `0.90` ở trạng thái 6 sự kiện.

## Ràng buộc

- Chỉ sửa file frontend cần thiết dưới `finalsource/`.
- Không đổi API, state flow, dữ liệu, route, validation hoặc schema.
- Không đọc security resource, security scope, catalog, audit finding hoặc cấu hình thí nghiệm thô.
- Không thêm dependency và không tạo/chạy test hay test case.
- Không chạy build, Docker, audit hoặc repair khác; tác nhân điều phối sẽ rebuild, chụp lại và đo độc lập.
- Kết thúc bằng danh sách file đã sửa và giải thích ngắn về thay đổi hình học dọc.
