# Khảo sát auth theo góc nhìn tester

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Đọc khi tester không có contract nội bộ hoặc cần biết nghiệp vụ auth nào thực sự kiểm được.
Không yêu cầu tài liệu mà người dùng đã nói không có. Skill chịu trách nhiệm thu thập
bằng chứng và lập phạm vi kiểm thử; không thêm endpoint hay sửa sản phẩm để đủ checklist.

Khi user chọn kiểm auth lifecycle sâu, dùng câu hỏi và continuity (tài liệu lịch sử không đi kèm)
để phân biệt natural expiry/synthetic control, relogin/refresh và khả năng kiểm
cùng-session. Không mở lifecycle chỉ để điền đủ inventory hoặc bàn giao scan thường.

## Thu thập khả năng có thể quan sát

Tận dụng scope/quyền còn hiệu lực. Đọc nguồn hoặc tài liệu có sẵn không cần credential.
Chỉ mở UI/gọi API/login/tạo fixture trong quyền đã giao. Kiểm secret gate của mode trước
khi đưa credential thật qua scanner; khảo sát nguồn không cần đợi mode đó được admit.

- Đọc OpenAPI/routes nếu có; với UI, quan sát form, hành vi và request thực tế trong
  phiên được phép. Nguồn là lựa chọn bổ sung, không phải prerequisite cho black-box testing.
- Ghi method/path, actor slot, loại bằng chứng (source/documented/runtime), file/hash
  hoặc receipt đã giảm dữ liệu, và thời điểm. Không lưu password/token hay response chứa
  secret vào report. Endpoint mang tên `refresh` không tự chứng minh refresh đã hoạt động.
- Lập inventory: login, protected business request, identity/role, expiry, refresh,
  client logout, server revoke/logout, role change, restart/recovery. Tách local logout
  khỏi invalidation phía server. Scope tìm kiếm hữu hạn không chứng minh toàn sản phẩm
  không có tính năng; ghi `not_observed_in_scope` cùng nơi đã khảo sát.
- Chọn positive business probe hiện có và anonymous/invalid-session control nếu được
  phép. Protected acceptance/disclosure của fixture thuộc actor có thể chứng minh phiên
  được chấp nhận trong scope đó. Login user ID/JWT claims/list membership riêng lẻ không
  là continuous identity/role proof. Không bắt buộc phải có endpoint tên `whoami`, nhưng
  identity oracle thay thế phải ràng buộc subject/role độc lập đủ cho assertion được nêu.

Áp dụng [hợp đồng phạm vi](assessment-scope-and-completion.md) khi chuyển khảo sát
thành assessment: unsupported/not-observed/skipped không tự miễn nghĩa vụ. Thiếu
role/fixture cần nguồn đã kiểm, route bị chặn và bước tháo gỡ; chỉ quyết định rõ của
user giảm nhiệm vụ. Kết thúc khảo sát không có nghĩa track đã đánh giá xong.

## Quyết định coverage

Mỗi capability lưu `availability`, `verification`, `disposition`, `reason`,
`evidenceRefs`, `coverageGap`. Dùng các nghĩa sau:

- Quan sát assertion thực thi đúng: `runtime_pass` cho đúng actor/operation/lifecycle
  đã kiểm. Không nâng source-supported hoặc status200 thành runtime pass.
- Có nguồn/UI cho tính năng nhưng chưa kiểm runtime: `unverified`; ghi prerequisite
  cụ thể còn thiếu, chẳng hạn secret gate hoặc scope HTTP. Không gọi là unsupported.
- Không thấy giao thức/tính năng trong scope khảo sát: `not_observed_in_scope`;
  khi người dùng cho phép bỏ tính năng không kiểm được, ghi `skipped` với lý do và
  coverage gap. Thiếu refresh không ngăn thực hiện login-only workflow có prerequisite đủ.
- Assertion đã chạy và sai, ví dụ token revoked vẫn đọc được dữ liệu: `runtime_fail`.
  Không biến lỗi này thành skip dù người dùng cho phép bỏ tính năng chưa hỗ trợ.
- Credential transport/auditor/ownership không an toàn: chặn đúng execution mode.
  Đây là prerequisite an toàn, không phải tính năng sản phẩm được phép skip.

Khóa lại case applicability trước run; discovery mới làm thay phạm vi thì ghi amendment
và plan mới. Báo số pass/fail/skipped/unverified riêng, giữ denominator và lý do bỏ qua.
Không sửa verdict/evidence cũ. Kết luận có thể là hoàn tất khảo sát/implementation trong
scope tester với coverage thiếu; không tự cấp G3, full G4, R1 hoặc security approval.

## Ví dụ lịch sử finalsource ở checkpoint 19/10/2026

Khảo sát nguồn ngày19/10/2026 thấy login/register, JWT expiry, protected business routes
và logout xóa state/storage phía frontend. Chưa thấy giao thức refresh/server revoke,
role lifecycle hoặc continuous identity oracle đủ trong nguồn đã đọc. Không dùng
local logout thay server invalidation. Người dùng đã cho phép bỏ tính năng không thể
kiểm của sản phẩm này; ghi các mục đó skipped kèm coverage gap. Đây không phải quyền
quét sản phẩm mới hoặc dùng native JSON bearer đang bị secret gate chặn trong
mode/checkpoint đó. Research có [executor/retention và proof riêng](be-authenticated-research.md);
snapshot này không phủ định capability mới hoặc tự admit profile khác.

Kết quả/pins cụ thể: discovery W5 (historical dev artifact, not bundled).
Snapshot này là ví dụ lịch sử; lần chạy sau xác minh nguồn/runtime và scope hiện tại.
