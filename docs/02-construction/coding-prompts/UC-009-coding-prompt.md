---
artifact_type: coding-prompt
status: Approved
approved_at: '2026-11-14T11:44:35.723+07:00'
approval_source: 'TungLamLuu xác nhận tiếp tục sau khi nhận bản nháp Prompt A–D'
schema_artifact: docs/02-construction/implementation/UC-009/schema.json
uc_id: UC-009
uc_name: Manage Wishlist
source_use_case: docs/01-inception/use-cases/uc-09-manage-wishlist.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC009-20261114-009.json
experiment_configuration_checksum: sha256:617abb0097d5174ad1da76509b13f1dfa72415037035284690dff0db32044f4d
generated_at: '2026-11-14T11:40:39.894+07:00'
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: '2026-11-14T11:40:39.894+07:00'
prompt_generation_started_epoch_ms: 1794631239894
prompt_generation_ended_at: '2026-11-14T11:41:34.120+07:00'
prompt_generation_ended_epoch_ms: 1794631294121
prompt_generation_duration_seconds: 54.227
figma_source: '12_Wishlist, 418:11632, docs/00-context/FIGMA-LINK-REVIEW.md'
figma_dataset: clicon-v1-2026-09-21
figma_manifest: resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json
figma_manifest_checksum: sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-009 — Manage Wishlist

## Giới hạn triển khai

Dùng UC bất biến làm hợp đồng chức năng và snapshot Figma làm chuẩn giao diện. Chỉ sinh mã trong finalsource/ sau khi prompt và đề xuất schema được duyệt và lượt chạy được kích hoạt. Ghi telemetry và hash mã nguồn theo quy trình. Kiểm tra runtime bằng Docker Compose v2. Không tạo hoặc chạy functional test hay test case.

## Prompt A — Backend API

Thêm module Wishlist vào NestJS. Ba endpoint phục vụ khách và khách hàng đăng nhập: GET /api/v1/wishlist, PUT và DELETE /api/v1/wishlist/items/:variantId. Dùng định danh trình duyệt với vòng đời độc lập khỏi tài khoản và giỏ hàng. Từ chối body và query được gửi vào các endpoint, kiểm tra UUID trên PUT/DELETE.

Duy trì danh sách theo từng variant, thứ tự lưu lần đầu và hạn bảy ngày tính từ PUT/DELETE thành công, kể cả thao tác lặp. GET không gia hạn. Lưu trùng thành công và giữ vị trí. Xóa mục vắng mặt thành công. Chỉ lần lưu mới cần tra catalog để xác minh product và variant đã xuất bản. Cho phép lưu variant đã xuất bản nhưng hết hàng. Giới hạn 50 mục gồm cả mục không còn khả dụng. Tuần tự hóa cập nhật theo danh sách để giữ giới hạn và các mục khác dưới truy cập đồng thời. Thao tác thành công cuối cùng trên cùng variant quyết định membership. Giữ danh sách qua login, logout, hết phiên và checkout.

GET thành công HTTP 200 với message `Wishlist retrieved.` và data.wishlist gồm itemCount và items. Giữ chính xác các trường variantId, productId, slug, name, options, imageUrl, currency, price, compareAtPrice, status. Dùng dữ liệu catalog hiện hành, tiền USD theo cent nguyên và fallback ảnh UC-05. options gồm color, size, memory, storage, mỗi khóa là chuỗi có giá trị hoặc null. Giữ danh tính hiển thị cuối cùng cho mục UNAVAILABLE và trả giá null. Lỗi catalog trả lỗi dịch vụ theo UC, còn danh sách rỗng không cần catalog. PUT/DELETE thành công HTTP 200 trả data gồm variantId, saved, itemCount, với message lần lượt `Saved to wishlist.` và `Removed from wishlist.`.

Dùng interceptor và bộ lọc ngoại lệ chung, giữ code và errors tùy chọn theo hợp đồng hiện hành. Áp dụng bảng mã, HTTP status và nguyên văn message của UC cho VALIDATION_ERROR, VARIANT_NOT_FOUND, WISHLIST_LIMIT_REACHED, CATALOG_UNAVAILABLE, WISHLIST_UNAVAILABLE và INTERNAL_ERROR. Dùng contract UC-06 hiện có cho giỏ hàng. Trình đề xuất schema riêng cho dữ liệu trình duyệt, expiry, membership, thứ tự và snapshot hiển thị trước khi chỉnh entity hoặc migration.

## Prompt B — Frontend UI

Dựng WishlistPage ở /wishlist bằng React, TypeScript và Tailwind trong shell hiện có. Tái tạo mọi nhóm hiển thị từ snapshot cục bộ của node 418:11632, gồm header/footer, breadcrumb, bảng sản phẩm, giá, tồn kho, các hành động và nút xóa. Dùng Public Sans, màu và kích thước theo snapshot. Giữ nhãn `ADD TO CARD` và biểu tượng giỏ. Dùng dữ liệu catalog thực, hiện cấu hình dưới tên và chỉ gạch giá so sánh khi có. Hiện trạng thái tồn kho bằng chữ và màu, có tên truy cập được cho nút xóa/thêm. Mục UNAVAILABLE hiện dấu gạch ngang và chú thích giá, vô hiệu liên kết và thao tác giỏ, vẫn cho xóa. Mục OUT OF STOCK vẫn xem được chi tiết. Có placeholder trung tính cho ảnh lỗi.

Kết nối heart ở header, Wishlist ở footer và nút lưu/xóa trên chi tiết sản phẩm. Trang rỗng hiển thị `Your wishlist is empty.` và `Browse products` đến /shop. Bổ sung loading, retry và feedback theo token của khung, ghi nhận các điểm suy ra từ UC. Giữ các phần chỉ xuất hiện trong Figma ở mức hiển thị nếu UC không giao hành vi. Kiểm tra đủ 100% nhóm hiển thị và độ tương đồng cảm nhận tối thiểu 0.90 trong điều kiện xác định.

## Prompt C — Frontend Logic và tích hợp API

Dùng API client và trạng thái giỏ hàng hiện có. Đọc wishlist khi vào route và khi khởi tạo nút trên trang chi tiết. Suy ra trạng thái lưu theo variant đang chọn từ danh sách đã xác nhận. Điều hướng từ mục đã lưu đến /products/:slug?variant=<variantId> với đúng variant. Thẻ UC-04 thiếu cấu hình hợp lệ dẫn đến trang chi tiết để chọn.

Gửi PUT hoặc DELETE với variantId được giữ tại thời điểm nhấn. Chỉ cập nhật membership khi phản hồi xác nhận, sau đó tải danh sách để đồng bộ. Chặn thao tác membership chồng nhau trong cùng view và bỏ qua kết quả cũ. Tải lại khi vào trang để thấy thay đổi từ tab khác. Phản hồi đến muộn chỉ tác động variant gốc. Bỏ mục cuối chuyển sang trạng thái rỗng.

Add to Cart cho mục IN_STOCK đọc GET /api/v1/cart rồi gọi POST /api/v1/cart/items với variantId, quantity 1 và expectedRevision từ lần đọc. Dùng data.cart và itemCount đã xác nhận để cập nhật số giỏ và cung cấp `View cart`. Chặn lần thêm chồng nhau. Giữ membership qua thêm giỏ và checkout.

## Prompt D — Validation và xử lý lỗi

Khóa nút lưu/xóa khi chưa xác nhận được membership, đang xử lý, hoặc thiếu variant hợp lệ. Với lỗi tải, phân biệt lỗi mạng và phản hồi sai cấu trúc theo message của UC, giữ dữ liệu hợp lệ cũ ở trạng thái stale và hiện retry. Với lỗi từ chối mutation rõ ràng, giữ membership đang hiển thị. Khi mutation đã được xác nhận mà refresh lỗi, báo lỗi refresh. Khi phản hồi mutation thiếu hoặc không dùng được, GET đối soát trước thao tác tiếp theo. Nếu đọc thất bại, giữ khóa và hiện retry.

Hiển thị lỗi giỏ ngay cạnh thao tác, làm mới dữ liệu giỏ/wishlist liên quan và giữ nguyên contract lỗi UC-06. Khi kết quả thêm giỏ chưa rõ, đọc lại giỏ trước khi cho phép thêm lần nữa. Không tự gửi lại POST, giảm số lượng hay chọn variant khác. Không diễn giải lỗi load thành danh sách rỗng.
