---
artifact_type: coding-prompt
status: Approved
approved_by: TungLamLuu
approved_at: "2026-11-14T18:28:23+07:00"
approval_source: "Xác nhận duyệt prompt A–D và schema trong chat"
uc_id: UC-011
uc_name: View and Update Account Profile
source_use_case: docs/01-inception/use-cases/uc-11-manage-account-profile.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC011-20261114-001.json
experiment_configuration_checksum: sha256:aef6ed280a335380fedbd2945c60afa62885daebe9d1477dfbc224883ef8b41e
generated_at: "2026-11-14T18:20:37.317+07:00"
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: "2026-11-14T18:20:37.317+07:00"
prompt_generation_started_epoch_ms: 1794655237318
prompt_generation_ended_at: "2026-11-14T18:21:34.037+07:00"
prompt_generation_ended_epoch_ms: 1794655294038
prompt_generation_duration_seconds: 56.72
figma_source: "clicon-v1-2026-09-21 / 478:17305 / Clicon node 478:17305"
figma_manifest: resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json
figma_manifest_checksum: sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-011/schema.json
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-011 — Xem và cập nhật hồ sơ tài khoản

## Ranh giới triển khai

Giữ nguyên đặc tả UC và các chuỗi giao diện/API tiếng Anh đã quy định. Dùng mã hiện có trong `finalsource/` và quy trình Docker Compose v2. Chỉ sửa mã nguồn sau khi prompt và schema được duyệt và lượt chạy được kích hoạt. Ghi nhận số liệu theo quy trình và đóng băng mã băm nguồn cuối. Không tạo hoặc chạy test case.

## Prompt A — API backend

Triển khai NestJS `GET /api/v1/account/profile` và `PUT /api/v1/account/profile` dùng cookie phiên UC-02 và định danh khách hàng đã xác minh, đang hoạt động. Giữ thời hạn phiên tám giờ và hợp đồng `GET /api/v1/auth/session`. GET không nhận body hoặc query. PUT không nhận query và yêu cầu đủ bảy khóa `expectedRevision, fullName, displayName, username, secondaryEmail, phone, location`. Từ chối khóa ngoài hợp đồng và kiểu sai, kể cả khóa bổ sung trong location.

- `expectedRevision` là số nguyên JSON không âm. `fullName` sau trim dài 2–100 Unicode code point. `displayName` là null hoặc 1–100 Unicode code point sau trim.
- `username` là null hoặc 3–30 chữ cái ASCII, chữ số hoặc dấu gạch dưới. Giữ nguyên hoa thường và cho phép trùng. `secondaryEmail` là null hoặc email hợp lệ tối đa 254 ký tự sau trim và chuyển chữ thường. `phone` là null hoặc dấu cộng theo sau bởi 8–15 chữ số ASCII, chữ số đầu khác 0.
- `location` là null hoặc bộ ba `countryCode: US`, `regionCode: CA` và `postalCode` gồm đúng năm chữ số ASCII. Email phụ, điện thoại và username chỉ phục vụ hiển thị hồ sơ.

Khách hàng hiện hữu bắt đầu ở revision 0 với các trường tùy chọn null. Đọc tên và email chính từ tài khoản hiện hữu. So sánh revision tại thời điểm ghi, cập nhật toàn bộ trường hợp lệ và tăng revision một đơn vị trong cùng thao tác nguyên tử, kể cả PUT có giá trị trùng với bản đang lưu. GET và PUT bị từ chối giữ revision hiện tại. Dữ liệu trả về phải là ảnh chụp của lần ghi thành công tương ứng. Tên chính được phản ánh trong lần đọc phiên tiếp theo. Giữ ranh giới hồ sơ với dữ liệu đơn hàng, checkout và các bộ sưu tập trình duyệt theo UC.

Trả HTTP 200 qua interceptor theo `{ success: true, message, data }`, với `Profile retrieved.` hoặc `Profile updated.`. `data.profile` có đủ `id, revision, fullName, displayName, username, email, secondaryEmail, phone, location, avatarUrl`. `data.locationOptions` chứa United States (US), California (CA). ID là UUID tài khoản và avatar chỉ đọc, có thể null.

Dùng filter hiện tại cho `success, statusCode, message, timestamp, path` và giữ các trường nghiệp vụ an toàn đã có trong filter. Ánh xạ đúng UC: 400 `VALIDATION_ERROR` — `Please correct the highlighted fields.` và `errors` tùy chọn theo đường dẫn trường, 401 `UNAUTHENTICATED` — `You must sign in to continue.`, 409 `PROFILE_CHANGED` — `Your profile changed elsewhere. Reload it before saving again.`, 503 `PROFILE_UNAVAILABLE` — `Your profile is temporarily unavailable. Please try again later.`, 500 `INTERNAL_ERROR` — `Unable to complete your request. Please try again later.`.

## Prompt B — Giao diện cài đặt tài khoản

Thêm `/account/settings` có thể mở trực tiếp và tải lại. Tái sử dụng giao diện tài khoản, liên kết Settings từ dashboard và mục Setting trên thanh bên. Dùng React, TypeScript và Tailwind với snapshot node 478:17305, Public Sans, bố cục biểu mẫu hai cột, nút #FA8232, viền #E4E7E9 và breadcrumb Home > User Account > Settings.

Hiển thị đầy đủ nhóm hiển thị thuộc phạm vi UC. Account Setting có avatar chỉ đọc hoặc chữ cái đầu, Display Name, Username, Full Name, Email chỉ đọc, Secondary Email, Phone Number, Country/Region, States, Zip Code và SAVE CHANGES. Hiển thị `Profile label only; sign in with your email.` và `Email changes are not available here.`. Giữ tiêu đề Billing Address, Shipping Address và Change Password với trạng thái vô hiệu hóa và `Available in a separate account feature.`. Kết nối các đích đã triển khai theo UC và biểu thị các mục chưa có chức năng là vô hiệu hóa. Ghi lại các bổ sung trực quan được UC yêu cầu khi snapshot thiếu trạng thái. Đối chiếu ảnh runtime với snapshot trong cùng điều kiện, đạt bao phủ 100% node hiển thị áp dụng và độ tương đồng tối thiểu 0,90.

## Prompt C — Tích hợp và trạng thái frontend

Giải quyết phiên trước khi hiển thị hồ sơ. Đọc GET qua API client hiện có, lưu snapshot gốc và revision riêng với bản nháp. Hiển thị email chính chỉ đọc. Dùng locationOptions cho quốc gia và vùng. Khi bỏ quốc gia hoặc thay đổi làm vùng hiện tại không còn hợp lệ, xóa vùng/mã bưu chính phụ thuộc. Chuyển trường tùy chọn trống thành null.

PUT gửi đủ bộ trường chỉnh sửa và revision đã tải. Sau khi nhận phản hồi hợp lệ, thay snapshot và bản nháp bằng payload chuẩn hóa, xóa dirty, hiển thị `Profile updated.`, cập nhật tên trong trạng thái tài khoản chung và đọc lại session. Lỗi tạm thời khi đọc lại session giữ kết quả PUT đã xác nhận và cho phép thử lại đọc session. 401 xác định hết hiệu lực thì xóa trạng thái và chuyển tới `/sign-in`. Bỏ qua phản hồi lỗi thời sau khi điều hướng hoặc khi phiên/tài khoản thay đổi.

## Prompt D — Kiểm tra đầu vào và phục hồi

Bật SAVE CHANGES khi bản nháp thay đổi, hợp lệ và không có thao tác đang chạy hoặc đang chờ đối soát. Khi dirty, hiển thị `Unsaved changes will be lost if you leave this page.`. Điều hướng hoặc tải lại loại bỏ bản nháp. Hiển thị trạng thái tải, ngăn gửi trùng và giữ bản nháp khi nhận 400. Gắn lỗi trường nếu có. Khi nhận 401, xóa hồ sơ đang hiển thị và bản nháp rồi chuyển đến Sign In.

Với 409, hiển thị thông báo từ UC, giữ bản nháp và chặn lưu cho tới khi người dùng chọn Reload profile. Với kết quả lưu không xác định, hiển thị `We could not confirm your profile update. Reload your profile before trying again.` và chặn lưu cho tới khi GET phục hồi thành công. GET thay bản nháp bằng dữ liệu đã lưu, hoặc giữ trạng thái phục hồi và nút thử lại nếu lỗi. Không tự gửi lại PUT. Khi không có HTTP response, hiển thị `Unable to connect. Please check your connection and try again.` và áp dụng đối soát nếu đang lưu. Dữ liệu hồ sơ sai cấu trúc hiển thị `Unable to load your profile. Please try again.`. Trình bày lỗi dịch vụ với thao tác thử lại phù hợp.
