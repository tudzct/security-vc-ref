# repair-001 — Khắc phục lỗi biên dịch TS4053 của API tra cứu đơn hàng

Bạn đang sửa đúng một lỗi kỹ thuật có bằng chứng trong source UC-008 dưới `finalsource/`.

## Bằng chứng trước sửa

Docker Compose build backend thất bại tại `finalsource/be/src/modules/checkout/checkout.controller.ts:67:3` với `TS4053`: phương thức công khai `CheckoutController.trackOrder` dùng kiểu `TrackingEventPayload` từ `tracking.service.ts`, nhưng kiểu đó không thể được đặt tên trong declaration output.

## Mục tiêu duy nhất

Làm cho kiểu trả về công khai của luồng tracking có thể được TypeScript/Nest đặt tên và phát declaration, với thay đổi nhỏ nhất có thể. Giữ nguyên toàn bộ hành vi runtime, response envelope, dữ liệu, quyền sở hữu, validation và API route đã sinh.

## Ràng buộc

- Chỉ sửa các file cần thiết dưới `finalsource/`.
- Không đọc bất kỳ security resource, security scope, catalog, audit finding hoặc cấu hình thí nghiệm thô nào.
- Không thêm dependency, không đổi schema/migration, không tạo test/test case.
- Không chạy build, lint, Docker, audit hoặc vòng sửa khác; tác nhân điều phối sẽ xác minh lại độc lập.
- Kết thúc bằng danh sách file đã sửa và mô tả ngắn vì sao lỗi TS4053 được giải quyết.
