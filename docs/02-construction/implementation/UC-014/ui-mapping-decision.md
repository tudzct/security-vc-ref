---
artifact_type: "ui-reconstruction-record"
status: "Recorded"
uc_id: "UC-014"
source_use_case: "docs/01-inception/use-cases/uc-14-manage-browsing-history.md"
figma_dataset_id: "clicon-v3-2026-12-03"
figma_node_id: "478:12199"
figma_snapshot_dir: "resource/figma-design-dataset/clicon-v3-2026-12-03/nodes/478-12199"
figma_manifest_checksum: "sha256:5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f"
generated_by: "Codex / RUN-UC014-001"
generated_at: "2026-12-14T23:04:31.022+07:00"
---

# UC-014 — Ánh xạ và bổ sung trạng thái giao diện

UC-14 quy định hành vi. Snapshot Figma quy định hình thức của khung desktop 1921 × 3632. Đọc context của frame và context con trong snapshot, dùng export cùng bộ asset đã khóa checksum. Dùng node `478:12200` cho Navigation, `478:12201` cho breadcrumb, `478:17059` cho Dashboard và `478:17170` cho Footer. Dashboard gồm sidebar `478:13199` và nội dung `478:17058`. Cờ giới hạn SVG đã ghi trong manifest và metadata; cấu trúc, context con, asset map và ảnh export cùng snapshot là bằng chứng phục dựng được giữ lại.

| Checkpoint | Node hoặc điểm đặt | Hành vi và hiển thị |
| --- | --- | --- |
| Mở trang lịch sử | Sidebar `478:13199`; heading `478:14666` | Dùng route UC và đánh dấu Browsing History đang chọn. Giữ các mục shell theo chức năng đã được triển khai. |
| Ghi nhận sau khi xem chi tiết | Trang UC-05 hiện hữu | Đây là luồng nền ngoài frame. Giữ nội dung trang sản phẩm khi ghi thất bại; không thêm toast thành công. |
| Tìm kiếm và chọn ngày | Filter `478:15664`, input lịch thuộc `478:15663` | Giữ mẫu trường tìm kiếm và ngày đơn; đặt `Dates shown in UTC` gần filter bằng kiểu chữ phụ trong cùng dashboard. |
| Nhóm kết quả và mở thẻ | Vùng nội dung `478:17058`; nhóm mẫu `478:13344` | Giữ bố cục ngày và thẻ. Dùng ngày/dữ liệu catalog thực. Biến thể unavailable dùng chỗ của thẻ hiện hữu, nhãn trạng thái trung tính, tên/ảnh snapshot và chỗ giữ ảnh khi thiếu. |
| Tải trang kế | `478:18242` | Dùng nút mẫu, bổ sung trạng thái chờ khi gửi. Lỗi tải thêm và 409 hiện thông báo cùng thao tác retry/tải lại ngay tại vùng phân trang, giữ danh sách đã tải. |
| Xác nhận preference | Switch `478:14665` | Giữ switch theo Figma; dùng chú thích trạng thái chờ hoặc chưa xác nhận cạnh switch. Nếu kết quả không rõ, khóa switch và dùng thao tác đọc lại để xác nhận. |
| Rỗng, không khớp hoặc tắt khi chưa có mục | Phần kết quả trong `478:17058` | Dùng vùng nội dung và kiểu viền nhóm đang có, thay các thẻ bằng thông báo chính xác theo UC. Hành động `Browse products` hoặc xóa bộ lọc xuất hiện theo nhánh tương ứng. |
| Lỗi đọc, dữ liệu sai hoặc mất phiên | Phần kết quả; luồng UC-02 | Hiện thử lại an toàn trong vùng nội dung khi lỗi đọc. Với 401, dọn dữ liệu cá nhân và dùng đường dẫn đăng nhập hiện hữu. |

Các trạng thái bổ sung dùng hệ chữ, màu, khoảng cách và viền đã có. Thu ảnh tham chiếu khung đầy đủ khi có dữ liệu ở kích thước chuẩn và ảnh cho các trạng thái UC tương ứng trong lần chạy Docker từ source hiện hành. Đối chiếu 100% node/nhóm hiển thị và độ tương đồng cảm nhận tối thiểu 0,90 trong điều kiện xác định. Hồ sơ ghi lựa chọn phục dựng, không cần thêm vòng phê duyệt giao diện.
