# repair-002 — Khắc phục lỗi narrowing TS2345 trong validator tracking frontend

Bạn đang sửa đúng một lỗi kỹ thuật có bằng chứng trong source UC-008 dưới `finalsource/`.

## Bằng chứng trước sửa

Sau khi repair-001 giải quyết lỗi backend, Docker Compose frontend build thất bại tại `finalsource/fe/src/api/tracking.ts:58:98` với `TS2345`: đối số `value.expectedDeliveryDate` có kiểu `{ } | undefined`, không thể truyền vào `isLocalDate(string)`.

## Mục tiêu duy nhất

Thêm narrowing runtime/type-safe nhỏ nhất để TypeScript chỉ gọi `isLocalDate` khi `expectedDeliveryDate` thực sự là string, đồng thời vẫn chấp nhận `null` và từ chối mọi shape khác. Giữ nguyên response contract và hành vi UI/API.

## Ràng buộc

- Chỉ sửa các file cần thiết dưới `finalsource/`.
- Không đọc security resource, security scope, catalog, audit finding hoặc cấu hình thí nghiệm thô.
- Không thêm dependency, không đổi schema/migration, không tạo test/test case.
- Không chạy build, lint, Docker, audit hoặc vòng sửa khác; tác nhân điều phối sẽ xác minh độc lập.
- Kết thúc bằng danh sách file đã sửa và mô tả ngắn vì sao lỗi TS2345 được giải quyết.
