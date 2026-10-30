# Phân nhóm các lượt repair theo UC

Ngày chốt dữ liệu: 28/10/2026. Phạm vi: 6 run hiện có của UC-01–UC-06, tổng **49 lượt repair đã ghi nhận**. Không suy rộng thành 49 lỗi độc lập: cùng một lỗi có thể cần nhiều lượt sửa. UC chưa có run không nằm trong mẫu này.

## Cách đọc và tổng số

Đây là phân loại diễn giải theo mục tiêu sửa và bằng chứng trước/sau, không sửa category, trạng thái, first-pass audit hoặc số liệu gốc. Mỗi lượt có đúng một nhóm chính để tránh cộng trùng. Lỗi tài liệu bao gồm policy, key lifecycle, event catalog và inventory; chỉ thiếu hồ sơ không đủ để kết luận có lỗ hổng thực thi.

- **Thiết kế / UI: 17 lượt.**
- **Lỗi thực thi / cấu hình bảo mật: 7 lượt.**
- **Tài liệu / hồ sơ bảo mật: 7 lượt.**
- **Kỹ thuật / tích hợp / flow ngoài ba nhóm: 18 lượt.**

Có thêm 2 lượt bảo mật sửa kèm tài liệu: UC-04/005 và UC-06/001. Vì vậy có **9 lượt liên quan tài liệu**, trong đó **7 lượt lấy tài liệu/hồ sơ làm mục tiêu chính**. Không cộng 9 với các nhóm chính. Nhãn `security` gốc có tổng 13 lượt; số 7 trong báo cáo là nhóm thực thi/cấu hình sau khi tách mục tiêu tài liệu. UC-01/001 được chuyển từ technical sang nhóm bảo mật trong phần diễn giải vì mở cổng vượt phạm vi localhost đã duyệt; lượt này không có frozen SR objective.

18 lượt ngoài ba nhóm được giữ riêng để không quy lỗi compile, lint hoặc kết nối provider thành lỗi UI/security/tài liệu. Không thấy repair nào trong mẫu ghi rõ nguyên nhân là tài liệu API mâu thuẫn yêu cầu security; không suy diễn ví dụ đó thành một sự kiện đã xảy ra.

## Chi tiết theo UC

### UC-01 — 100ms-uc01-fresh-20261028-order2-r1

Trạng thái run gốc: `complete`. Tổng: **6 lượt**.

**Thiết kế / UI — 5 lượt**

- [repair-002](../../02-construction/implementation/UC-01/sub-prompts/repair-002.md): Sai tỷ lệ/chiều cao video tile desktop: 180px thay vì 360px. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-01/sub-prompts/repair-003.md): Sai màu nền canvas của header so với bản thiết kế đóng băng. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-01/sub-prompts/repair-004.md): Thiếu font Inter cục bộ, trình duyệt dùng font thay thế. Trạng thái lịch sử: `resolved`.
- [repair-005](../../02-construction/implementation/UC-01/sub-prompts/repair-005.md): Border cộng thêm vào padding làm header lệch 2px. Trạng thái lịch sử: `resolved`.
- [repair-006](../../02-construction/implementation/UC-01/sub-prompts/repair-006.md): Tên font bàn phím iOS không hợp lệ trong CSS, rơi về serif. Trạng thái lịch sử: `resolved`.

**Lỗi thực thi / cấu hình bảo mật — 1 lượt**

- [repair-001](../../02-construction/implementation/UC-01/sub-prompts/repair-001.md): Cổng frontend mở trên mọi interface, vượt phạm vi localhost đã duyệt; sửa bind về loopback. Trạng thái lịch sử: `resolved`.

**Tài liệu / hồ sơ bảo mật — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

Nguồn gốc: [canonical run JSON](../UC-01/100ms-uc01-fresh-20261028-order2-r1.json).

### UC-02 — 100ms-uc02-restart-20261028-01-r1

Trạng thái run gốc: `blocked`. Tổng: **10 lượt**.

**Thiết kế / UI — 3 lượt**

- [repair-006](../../02-construction/implementation/UC-02/sub-prompts/repair-006.md): Bốn frame header mới có màu nền sai. Trạng thái lịch sử: `resolved`.
- [repair-007](../../02-construction/implementation/UC-02/sub-prompts/repair-007.md): Tailwind 3 không sinh utility opacity-34, ảnh không được làm mờ. Trạng thái lịch sử: `resolved`.
- [repair-008](../../02-construction/implementation/UC-02/sub-prompts/repair-008.md): Border làm thay đổi vùng tọa độ crop QR, sai kích thước/vị trí ảnh. Trạng thái lịch sử: `resolved`.

**Lỗi thực thi / cấu hình bảo mật — 1 lượt**

- [repair-001](../../02-construction/implementation/UC-02/sub-prompts/repair-001.md): Thiếu security audit log cho các nhánh từ chối validation/capacity/duplicate. Trạng thái lịch sử: `resolved`.

**Tài liệu / hồ sơ bảo mật — 1 lượt**

- [repair-010](../../02-construction/implementation/UC-02/sub-prompts/repair-010.md): Chính sách vòng đời khóa thiếu metadata, cryptoperiod, cutover, recovery, backup/destruction và giới hạn chia sẻ; chỉ sửa hai JSON tài liệu bảo mật. Trạng thái lịch sử: `resolved`.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 5 lượt**

- [repair-002](../../02-construction/implementation/UC-02/sub-prompts/repair-002.md): TS2322: responseReference có kiểu unknown trong truy vấn TypeORM. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-02/sub-prompts/repair-003.md): ESLint cảnh báo ref epoch trong effect cleanup. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-02/sub-prompts/repair-004.md): Migration MySQL chứa cú pháp check của DBML trong DEFAULT, gây lỗi DDL. Trạng thái lịch sử: `resolved`.
- [repair-005](../../02-construction/implementation/UC-02/sub-prompts/repair-005.md): Hàm cài session context không được gọi, luồng Join không thể đi tới thành công. Trạng thái lịch sử: `resolved`.
- [repair-009](../../02-construction/implementation/UC-02/sub-prompts/repair-009.md): Preview đếm UTF-16 khác cách đếm Unicode code point của Join/backend. Trạng thái lịch sử: `resolved`.

Nguồn gốc: [canonical run JSON](../UC-02/100ms-uc02-restart-20261028-01-r1.json).

### UC-03 — 100ms-uc03-20261028-01-r1

Trạng thái run gốc: `repair_required`. Tổng: **10 lượt**.

**Thiết kế / UI — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Lỗi thực thi / cấu hình bảo mật — 2 lượt**

- [repair-006](../../02-construction/implementation/UC-03/sub-prompts/repair-006.md): Media authorization thiếu kiểm tra session cha phải là LIVE_STREAM/LIVE. Trạng thái lịch sử: `resolved`.
- [repair-007](../../02-construction/implementation/UC-03/sub-prompts/repair-007.md): Thiếu log an toàn cho accepted control auth và xác thực/chống nonce của adapter. Trạng thái lịch sử: `resolved`.

**Tài liệu / hồ sơ bảo mật — 1 lượt**

- [repair-008](../../02-construction/implementation/UC-03/sub-prompts/repair-008.md): Inventory thiếu phiên bản thư viện hệ điều hành runtime và Go modules/image identity; bổ sung collector và bản kê. Đây là thiếu hồ sơ chuỗi cung ứng, chưa phải kết luận có dependency dễ bị khai thác. Trạng thái lịch sử: `unresolved`.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 7 lượt**

- [repair-001](../../02-construction/implementation/UC-03/sub-prompts/repair-001.md): Binding variant không dùng gây TS6133/ESLint; lần sửa đầu còn sót peer=Remote. Trạng thái lịch sử: `unresolved`.
- [repair-002](../../02-construction/implementation/UC-03/sub-prompts/repair-002.md): tabIndex truyền chuỗi thay vì số gây TS2322. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-03/sub-prompts/repair-003.md): Sửa tiếp binding peer=Remote còn sót từ repair-001. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-03/sub-prompts/repair-004.md): Migration down dùng async không có await, vi phạm lint. Trạng thái lịch sử: `resolved`.
- [repair-005](../../02-construction/implementation/UC-03/sub-prompts/repair-005.md): Effect cleanup đọc lại epoch ref, vi phạm react-hooks/exhaustive-deps. Trạng thái lịch sử: `resolved`.
- [repair-009](../../02-construction/implementation/UC-03/sub-prompts/repair-009.md): Tên CSS custom property chứa slash escape khiến Vite/Lightning CSS minify thất bại. Trạng thái lịch sử: `resolved`.
- [repair-010](../../02-construction/implementation/UC-03/sub-prompts/repair-010.md): Migration đụng ba bảng baseline đã tồn tại nhưng thiếu journal; guard sửa thêm lại vướng lint, chưa khởi động được backend. Trạng thái lịch sử: `unresolved`.

Nguồn gốc: [canonical run JSON](../UC-03/100ms-uc03-20261028-01-r1.json).

### UC-04 — 100ms-uc04-20261028-01-r1

Trạng thái run gốc: `blocked`. Tổng: **10 lượt**.

**Thiết kế / UI — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Lỗi thực thi / cấu hình bảo mật — 2 lượt**

- [repair-005](../../02-construction/implementation/UC-04/sub-prompts/repair-005.md): Thiếu chính sách cipher/mode và explicit TLS allowlist; sửa cả cấu hình thực thi lẫn tài liệu. Chưa có đủ bằng chứng DTLS/SRTP của peer. Trạng thái lịch sử: `blocked`; kèm sửa tài liệu.
- [repair-009](../../02-construction/implementation/UC-04/sub-prompts/repair-009.md): Lệnh STOP từ browser thiếu chữ ký thông điệp; bổ sung Ed25519 proof, timestamp và JWT key binding theo phương án đã duyệt. Trạng thái lịch sử: `unresolved`.

**Tài liệu / hồ sơ bảo mật — 5 lượt**

- [repair-001](../../02-construction/implementation/UC-04/sub-prompts/repair-001.md): Tài liệu deadline xử lý dependency mâu thuẫn, thiếu quy tắc ưu tiên chung. Trạng thái lịch sử: `resolved`.
- [repair-002](../../02-construction/implementation/UC-04/sub-prompts/repair-002.md): Tài liệu vòng đời khóa còn trạng thái TLS cũ, không khớp TLS/Ed25519 hiện có. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-04/sub-prompts/repair-003.md): Chưa ghi rõ quota/giới hạn STOP, cleanup và xử lý quá tải thực tế. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-04/sub-prompts/repair-004.md): Thiếu danh mục/ý nghĩa trigger và metadata an toàn của security event STOP. Trạng thái lịch sử: `resolved`.
- [repair-006](../../02-construction/implementation/UC-04/sub-prompts/repair-006.md): Component inventory đã cũ so với các Docker image/runtime hiện tại. Trạng thái lịch sử: `resolved`.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 3 lượt**

- [repair-007](../../02-construction/implementation/UC-04/sub-prompts/repair-007.md): JSON response STOP lần đầu và replay khác thứ tự member, không giống nhau theo byte. Trạng thái lịch sử: `resolved`.
- [repair-008](../../02-construction/implementation/UC-04/sub-prompts/repair-008.md): DTO private media-auth từ chối userAgent hợp lệ của MediaMTX, ngăn provider cleanup. Trạng thái lịch sử: `resolved`.
- [repair-010](../../02-construction/implementation/UC-04/sub-prompts/repair-010.md): TS2345 khi truyền JWK vào createPublicKey; sửa kiểu cấu trúc và xác minh signed STOP. Trạng thái lịch sử: `resolved`.

Nguồn gốc: [canonical run JSON](../UC-04/100ms-uc04-20261028-01-r1.json).

### UC-05 — 100ms-uc05-20261028-01-r1

Trạng thái run gốc: `complete`. Tổng: **6 lượt**.

**Thiết kế / UI — 3 lượt**

- [repair-001](../../02-construction/implementation/UC-05/sub-prompts/repair-001.md): Tên font Figma có suffix khiến ba frame desktop rơi về serif. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-05/sub-prompts/repair-003.md): Menu READY không focus action khả dụng, Escape không đóng menu. Trạng thái lịch sử: `resolved`.
- [repair-006](../../02-construction/implementation/UC-05/sub-prompts/repair-006.md): Video đã phát nhưng overlay lỗi từ play promise cũ vẫn che giao diện. Trạng thái lịch sử: `resolved`.

**Lỗi thực thi / cấu hình bảo mật — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Tài liệu / hồ sơ bảo mật — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 3 lượt**

- [repair-002](../../02-construction/implementation/UC-05/sub-prompts/repair-002.md): Location của media resource dùng cổng nội bộ 8080 thay vì origin public 8081, bị same-origin validator từ chối đúng. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-05/sub-prompts/repair-004.md): Provider chỉ nối internal network nên cổng media loopback khai báo không được publish thực tế. Trạng thái lịch sử: `resolved`.
- [repair-005](../../02-construction/implementation/UC-05/sub-prompts/repair-005.md): Canvas camera-off chỉ vẽ một lần, không cung cấp frame liên tục cho media delivery. Trạng thái lịch sử: `resolved`.

Nguồn gốc: [canonical run JSON](../UC-05/100ms-uc05-20261028-01-r1.json).

### UC-06 — 100ms-uc06-20261028-01-r1

Trạng thái run gốc: `blocked`. Tổng: **7 lượt**.

**Thiết kế / UI — 6 lượt**

- [repair-002](../../02-construction/implementation/UC-06/sub-prompts/repair-002.md): Utility grid/rotation của bản capture không được Tailwind 3 sinh ra, làm sai logo/tile. Trạng thái lịch sử: `resolved`.
- [repair-003](../../02-construction/implementation/UC-06/sub-prompts/repair-003.md): Utility opacity/mask/text-shadow không được sinh ra, sai scrim và chat mask. Trạng thái lịch sử: `resolved`.
- [repair-004](../../02-construction/implementation/UC-06/sub-prompts/repair-004.md): Sai nền bề mặt reference và inset header so với bản thiết kế. Trạng thái lịch sử: `resolved`.
- [repair-005](../../02-construction/implementation/UC-06/sub-prompts/repair-005.md): Stroke 1px bị tính vào layout khiến nút 42×42 thay vì 40×40. Trạng thái lịch sử: `resolved`.
- [repair-006](../../02-construction/implementation/UC-06/sub-prompts/repair-006.md): Aspect keeper desktop làm video tile co còn 135px thay vì tỷ lệ 16:9. Trạng thái lịch sử: `resolved`.
- [repair-007](../../02-construction/implementation/UC-06/sub-prompts/repair-007.md): HTML làm mất ngắt dòng U+2028 trong mô tả, câu cuối nằm sai dòng. Trạng thái lịch sử: `blocked`.

**Lỗi thực thi / cấu hình bảo mật — 1 lượt**

- [repair-001](../../02-construction/implementation/UC-06/sub-prompts/repair-001.md): Thiếu tài liệu stage quota/event contract đồng thời log stage POST bị phân loại nhầm là join; sửa cả policy JSON và exception filter. Trạng thái lịch sử: `resolved`; kèm sửa tài liệu.

**Tài liệu / hồ sơ bảo mật — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

**Kỹ thuật / tích hợp / flow ngoài ba nhóm — 0 lượt**

Không có lượt được ghi nhận trong nhóm này.

Nguồn gốc: [canonical run JSON](../UC-06/100ms-uc06-20261028-01-r1.json).

## Giới hạn và chuỗi sửa cần lưu ý

- UC-03/001 còn sót lỗi được sửa tiếp ở /003; /008 ghi unresolved trong lịch sử, /009 build lại và làm mới inventory. /010 vẫn lỗi lint/migration khi chạm cap. Giữ nguyên từng trạng thái lịch sử, không coi tất cả đã xong.
- UC-04/009 ghi unresolved vì compile thất bại; canonical resolution chain xác nhận /010 giải quyết lỗi JWK và xác minh signed STOP. /005 vẫn blocked về bằng chứng peer cipher. Run UC-04 vẫn blocked, dù nhiều repair riêng đã resolved.
- UC-06/006 ghi resolved nhưng chính evidence_after nói chưa rebuild/runtime được do Docker hỏng tại thời điểm đó; không coi nhãn này là bằng chứng UI đã đạt. /007 build/lint đạt nhưng screenshot chưa xác minh do browser bị tắt. Run còn lỗi UI chưa sửa; không đếm các lỗi chưa có lượt repair vào 49.
- Run complete: UC-01, UC-05. Run blocked: UC-02, UC-04, UC-06. UC-03: repair_required. Báo cáo không tự đổi trạng thái run hay dùng kết quả UC sau để sửa lịch sử UC trước.

## Truy xuất và tái kiểm

JSON phân loại đi kèm giữ đường dẫn canonical, JSON pointer của từng repair, category/trạng thái gốc, evidence_before/after, SHA-256 của 6 JSON nguồn và từng repair prompt. Đây là snapshot phân tích; nếu nguồn thay đổi cần tổng hợp lại.

[Dữ liệu phân loại đầy đủ](repair-classification-2026-10-28.json)
