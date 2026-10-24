# Chọn phần kiểm sâu hơn theo product

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Đọc khi lập trách nhiệm/fixture và các lượt tiếp theo, hoặc chọn kỹ thuật mở rộng
thực sự. Trước lựa chọn, áp dụng [hợp đồng phạm vi](assessment-scope-and-completion.md).
Nghiệp vụ cơ bản thuộc track chưa làm không tự là optional extension. Scan nhỏ chỉ
đủ kết thúc khi đã xử lý đúng nhiệm vụ hẹp user giao hoặc toàn nghĩa vụ theo
[handoff](product-assessment-handoff.md#4-điều-kiện-kết-thúc-và-trả-kết-quả);
không phải lập thêm campaign. Đây là hướng dẫn lập kế hoạch, không là CLI profile,
schema hay quyền chạy mới. Inventory vẫn theo [discovery](product-discovery.md).

## Chọn câu hỏi và phần tiếp theo

Từ mục tiêu và evidence/source đã có, nêu ngắn vài lựa chọn có giá trị. So sánh
ảnh hưởng nếu có lỗi, input người dùng kiểm soát, trạng thái dữ liệu cần chạm,
executor thực sự hỗ trợ và chi phí/tác động trong budget còn lại. Không tự đặt
risk score, tỷ lệ coverage tối thiểu hoặc lấy số request/rules làm chất lượng.
Chọn phần trả lời câu hỏi cụ thể cho từng lượt; phần thuộc nhiệm vụ chưa chạy vẫn
là nghĩa vụ có lượt tiếp/dependency, không thành lựa chọn tùy ý. Kỹ thuật sâu ngoài
mục tiêu có thể optional theo applicability; không xóa nghiệp vụ cơ bản của track.

Ghi trong kế hoạch/tài liệu sẵn có: câu hỏi → operation/input/actor/state →
baseline/fixture → executor/vector và proof áp dụng → chi phí/giới hạn → quan sát
đủ trả lời → lý do dừng. Đừng thêm trường bắt buộc vào workload hoặc schema.
Chọn fixture sau khi xét capability; không chuẩn bị dữ liệu cho vector bị reject.

## Anonymous

Candidate theo product: public search/filter có input hợp lệ; field được lưu rồi
hiển thị nếu có đường write/read phù hợp; validation; login policy khi source hoặc
evidence cho thấy liên quan. Field lưu/hiển thị cần phân biệt request ghi, nơi đọc
lại và nội dung thực thấy, không suy stored injection từ tên field.

Với search GET/query, một lượt có thể ưu tiên một input và baseline trả dữ liệu có
nghĩa, dùng rule/vector được admit trong caps. Các input quan trọng còn lại phải có
lượt tiếp/gap hoặc lý do tương đương có căn cứ, không suy đã kiểm từ input đại diện. Không đòi JSON
body, actor B hay BOLA nếu không phục vụ câu hỏi. Với login, phân biệt validation
với xử lý credential; non-fuzz fields phải hợp lệ cho nhánh được chọn. Không bật
mọi rule/strength hoặc thử lockout chỉ để mở rộng coverage. Xem [anonymous](be-anonymous-research.md).

## Authenticated

Tách query, body, path và header thành các lựa chọn khác nhau theo input thực của
product. Chỉ chọn vector executor/adapter/profile admit; header ở đây là input
nghiệp vụ nếu có, không tự mở fuzz credential/Authorization. Path seed chứa ID hay
ID malformed không chứng minh active path fuzz. Query proof không thay body proof.

Nếu mục tiêu cần write/readback, chọn mutation từng lượt cùng owned fixture và
post-state quan sát được, đúng quyền và contract. Đại diện cần lý do tương đương,
phần không đại diện vẫn có kế hoạch/gap trong trách nhiệm. Tách baseline seed, direct
business/oracle và payload active thực tới app. Không mở full CRUD/lifecycle vì có
login. Giữ identity oracle/monitoring trong [auth research](be-authenticated-research.md).

Ví dụ thiết kế: product chủ yếu nhận JSON body, common hiện chỉ admit GET/query.
Ghi mục tiêu body chưa đạt do implementation/guard-delivery proof; query subset chỉ
trả lời câu hỏi query. Chưa tạo body fixture hoặc dùng template query để tuyên bố
đạt mục tiêu chính. Đường chuyên biệt chỉ dùng đúng product và toàn side effects
khớp quyền hiện tại; không fallback finalsource hoặc gọi direct helper né rejection.
Kiểm lại [capability theo executor](multi-product-backend.md#capability-native-active-và-continuation)
trước execution; Markdown này không thêm hỗ trợ vector.

## BOLA

Chỉ mở khi được yêu cầu/chọn. Chọn actor–object–relation–action–state có ý nghĩa,
ID/reference ở path/query/body, owner positive và cross-owner cùng quan sát
disclosure/side effect. List/aggregate/pagination liên quan object scope thuộc trách nhiệm BOLA khi
contract/discovery có căn cứ; không tự đẩy order/collection isolation thành optional
vì cart dễ làm. Không bắt mọi filter dùng mọi kỹ thuật.
Không dựng tenant/shared/admin khi product không có căn cứ. Giữ nguồn direct
theo [BOLA research](bola-research.md#chọn-ownership-cases-và-đọc-kết-quả).

Relation rỗng và populated là hai điều kiện khác nhau. Ví dụ category populated
đã kiểm nhưng receipt vẫn null: chỉ kết luận theo category/state đã thử; receipt
populated còn not-run hoặc thiếu fixture. Không lấy proof relation này đóng gap
relation kia. Không ép populate mọi relation ngoài mục tiêu; relation quan trọng
trong nhiệm vụ còn thiếu fixture vẫn mở, không đủ để gọi assessment hoàn tất.

## Fixture chỉ cho case đã chọn

Với mỗi dependency thực sự cần, ghi trong tài liệu kỹ thuật hiện có:

- API/operation có thể lấy hoặc tạo fixture; quan hệ/owner/state cần; nguồn chứng
  minh payload hợp lệ. Nếu chưa thấy API, ghi chưa quan sát hoặc unsupported theo
  nguồn, không đoán endpoint hay tự chuyển sang DB.
- Có fixture hợp lệ hiện có được phép dùng hay cần fresh fixture theo entry?
  Xác minh provenance/binding/actor/state và quyền dùng cho run này. Fixture có sẵn
  không tự đáp ứng contract đòi fresh; không mượn IDs/credential lịch sử vì tiện.
- Quyền read/setup/mutation/post-state/cleanup cần cho đúng lane; executor có nhận
  subset đó không? Entry cố định làm thêm việc ngoài scope thì là dependency entry.
- Post-state tối thiểu đủ trả lời case: dữ liệu/quan hệ nào cần đọc trước/sau,
  phần không quan sát được và ảnh hưởng. Status thành công đơn lẻ không thay oracle.
- Dữ liệu giữ lại/xóa được qua API thực nào, exact IDs/provenance và giới hạn
  retention. Không hứa cleanup dữ liệu không có API/quyền xóa; không tự cleanup.

Kiến thức schema/dependency có thể dùng chung giữa track, nhưng quyền DB,
credentials và rows của run không tự tái dùng. Nếu API phù hợp đủ cho case đã
chọn, không đòi DB. Thiếu fixture của optional case chỉ chặn case đó; tiếp tục
search/read hoặc nhánh độc lập được phép. Nếu thiếu fixture chặn câu hỏi chính,
nêu mục tiêu còn partial/blocked và dependency cụ thể, không gọi toàn bộ product
không thể assessment. DB setup/observation không tính API/ZAP coverage.

## Điểm dừng

Dừng kỹ thuật mở rộng thực sự khi đã trả lời câu hỏi, budget hết, lợi ích thêm thấp
hoặc cần capability/quyền khác. Quy tắc này không loại nghĩa vụ cơ bản chưa kiểm.
Với nghĩa vụ đó, giữ backlog/dependency và nhiệm vụ partial/blocked khi không tiếp
tục hợp lệ; tiếp tục nhánh độc lập đủ điều kiện. Không tự nâng budget, giảm phạm vi
hay coi blocker là hoàn tất. Không xin lại quyền đã có hoặc tạo campaign vô hạn
để xóa mọi unknown; giữ gates/limits/inventory của executor.
