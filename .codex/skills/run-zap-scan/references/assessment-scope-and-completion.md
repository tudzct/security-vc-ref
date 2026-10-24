# Hợp đồng phạm vi nhiệm vụ và hoàn tất

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Đọc trước chọn workload/executor cho assessment. Áp dụng cùng authority, strict/research,
retention, capability/admission và scope guard hiện hành; tài liệu này không mở quyền,
profile, schema, CLI hay broad scan mới. Sửa skill/đọc saved evidence chỉ dùng thao
tác offline tương ứng. Status-only được đọc trạng thái scanner theo local-runtime,
không start/restart, product HTTP/login/fixture/scan hoặc thay DB/Docker. Lần chỉ
sửa skill không gọi runtime để validation.

## Bốn lớp cần giữ riêng

1. **Inventory có provenance:** method–route, input query/body/path, role,
   object–action–actor/relation–state; nguồn source/spec/runtime và phần còn cần xác minh.
2. **Phạm vi nhiệm vụ:** từ yêu cầu user và discovery thuộc track được giao. Với
   assessment cả track, giữ mọi operation/nghiệp vụ đã biết thuộc track và các chiều
   quan trọng trong danh sách trách nhiệm. Với user chủ động chỉ giao search/sample,
   tôn trọng giới hạn đó; không kéo toàn product hoặc BOLA vào nhiệm vụ hẹp. Inventory
   manifest có đủ năm track theo schema không có nghĩa cả năm là nhiệm vụ bắt buộc.
3. **Workload từng lượt:** tập thực thi hữu hạn đủ authority/capability/resource;
   ưu tiên rủi ro, input có nghĩa và dependency. Executor chỉ quyết định phần chạy được
   ngay, không quyết định xóa phần còn lại khỏi nhiệm vụ. Recipe chỉ khởi tạo workload.
4. **Kết quả nhiệm vụ:** đối chiếu lại lớp 2 với evidence đủ cho claim, phần chưa làm,
   dependency và loại trừ hợp lệ. Runner completed/evidence complete/verifier exit0,
   đủ file hoặc đã trả alerts không chứng minh assessment hoàn tất.

Giai đoạn theo track/subset là đơn vị thực thi và bàn giao tiến độ, không phải phép
giảm phạm vi nhiệm vụ. Lập thứ tự hữu hạn từ dependency/authority; dùng chung
scanner thì thực hiện tuần tự trừ khi đã có proof cô lập. Một giai đoạn terminal
có thể trả kết quả và prompt cho giai đoạn sau sau khi RUN/evidence được ghi đủ,
trong khi toàn assessment vẫn partial. Lỗi cục bộ khắc phục được của giai đoạn đã
giao vẫn phải xử lý trước điểm bàn giao; không chuyển chat để né lỗi. Xem
[quy trình nhiều chat](product-assessment-handoff.md#quy-trình-nhiều-giai-đoạn-và-chat).

## Trước execution: reconcile và lập lượt chạy

Trong plan/coverage hiện có và RUN tổng hợp theo [hợp đồng bàn giao](product-assessment-handoff.md#run-ngữ-cảnh-thao-tác-và-coveragegaps), ghi cho từng operation và chiều quan
trọng: trách nhiệm → kỹ thuật/độ sâu cùng lý do → input/role/state/baseline/fixture →
executor/admission và authority → lượt chạy/dependency → evidence/kết luận hoặc gap.
Nếu schema executor không có chỗ, ghi diễn giải trong RUN tổng hợp hoặc reference
hiện có; không thêm enum vào executor JSON, không sửa raw status. Discovery mới bổ sung nghĩa vụ có provenance; thay frozen
plan phải tạo plan/amendment mới, không sửa inventory đã khóa để admission pass.

Reconcile template với toàn danh sách trước execution. Thay disposition mẫu bằng lý
do riêng cho từng mục (không dùng chung “requires fixture/role/budget”). Phân biệt:
chưa lập workload; chờ lượt trong caps; thiếu authority cụ thể; thiếu fixture/role;
executor thiếu capability/proof; lỗi execution/capture/checker; chưa xác minh
applicability. Mỗi gap ghi nguồn, phần bị chặn, điều kiện/bên cần tháo gỡ và nhánh
độc lập tiếp tục được. Ghi rõ nguồn credential/fixture hợp lệ đã kiểm và phần chưa tìm
được; không forge role/token, sửa DB hoặc mượn authority lịch sử.

Không cần mọi endpoint × mọi rule/vector/role/state. Chọn kỹ thuật theo contract,
input, role, state và rủi ro có căn cứ. Một request chạm route không đủ chứng minh
đánh giá input, dữ liệu trả về hay quyền. Chọn đại diện phải giải thích tính tương
đương và phần không đại diện; không suy pass cho phần chưa thử. N/A chỉ loại chiều
không áp dụng có nguồn (ví dụ không có query, catalog dùng chung không có owner),
không loại cả route hoặc object lõi vì khó chạy.

Lập dependency DAG tới object nghiệp vụ cần kiểm trước khi gọi blocked: API/nguồn
fixture → identity/role → state → operation → oracle/post-state → cleanup/retention.
Không tạo fixture cho vector chưa admit; vẫn giữ kế hoạch và dependency của nó.
Public setup/login, crawl/import, identity monitoring và direct BOLA là lane riêng,
không thay native active DAST hoặc coverage track khác. Empty không đại diện populated.
Active bị chặn vẫn là active gap; không hạ xuống passive rồi đóng mục tiêu active.

## Dependency và semantics từng nhánh

### Gắn dependency vào case cần nó

Một operation có thể có các nhánh khác prerequisite: role, relation, state, input,
baseline/passive/active hoặc oracle. Chỉ tách những nhánh có khác biệt ảnh hưởng
quyết định; không sinh mọi tổ hợp. Với mỗi dependency, chỉ rõ case/nhánh bị chặn,
điều kiện áp dụng và nhánh còn tiếp tục khi đủ các prerequisite riêng của nó.
Dependency chung ở cấp operation chỉ gồm điều kiện mọi nhánh đều cần; không lấy
hợp của các dependency con làm gate bắt buộc cho cả operation. Các đường thay thế
cũng không tự thành yêu cầu phải có đồng thời.

Ví dụ, nếu order list có nhánh CUSTOMER và EMPLOYEE, thiếu identity EMPLOYEE chỉ
chặn nhánh EMPLOYEE, không thêm nó vào prerequisite của CUSTOMER. Thiếu capability
active query chỉ chặn case active đó; public baseline/passive không kế thừa gap
active, còn mục tiêu active vẫn mở. Fixture cho populated/mutation không tự chặn
empty/read/denial case không cần fixture đó. Không coi các nhánh này chạy được nếu
authority, binding hoặc prerequisite riêng chưa đủ. Khi executor thật gate cả
workload, chọn plan riêng cho subset được admit nếu entry hỗ trợ; nếu không, ghi
dependency entry đúng subset, không bypass gate hoặc sửa frozen inventory.

Trong JSON/tài liệu hiện có, biểu diễn được ánh xạ dependency → case/nhánh; nếu
schema runner không có chỗ, dùng RUN tổng hợp/reference liên kết rõ, không sửa schema.
Danh sách ở cấp operation nếu chỉ để tổng hợp phải ghi rõ phạm vi từng dependency,
không để người thực thi hiểu là mọi case phải đợi tất cả. Operation còn nhánh chưa
kiểm vẫn partial; giữ nhánh bị chặn trong trách nhiệm, không nâng phần còn lại thành
hoàn tất operation.

### Giữ riêng owner của object và quyền của actor

Từ source/policy, xác định object có owner hay là dữ liệu dùng chung, rồi mô tả
actor nào được làm action nào trên object đó theo relation/state. Actor có quyền
trên object của người khác không làm object mất owner hoặc trở thành shared catalog.
Ví dụ, policy cho EMPLOYEE confirm/update status các order của nhiều customer theo
state: order vẫn thuộc customer; kiểm grant theo role/state, actor thiếu quyền,
chuyển state trái phép và side effect. Không gắn nhãn shared catalog hoặc loại cả
ownership dimension chỉ vì EMPLOYEE không bắt buộc là chủ order.

N/A phải nêu đúng chiều không áp dụng và nguồn: catalog thực sự dùng chung khác
điều kiện “actor phải là owner” không áp dụng cho một role/action đã được grant.
Nếu chưa rõ relation/policy thì giữ chưa xác minh. Không dùng một câu mặc định cho
mọi action không phải owner-only hoặc sao chép lý do từ family object khác.

### Đọc lại artifact cuối

Sau khi sinh JSON, kể cả bằng script/template, đối chiếu dependency, responsibility,
N/A và lý do với nguồn và tài liệu kỹ thuật. Kiểm tình huống thiếu riêng một role
hoặc một kỹ thuật: chỉ các case phụ thuộc nó bị chặn. Kiểm object có owner nhưng
role được thao tác nhiều owner: nhãn vẫn giữ đúng owner và grant/state. Nếu prose
đã tách nhánh mà JSON gộp lại hoặc nhãn mâu thuẫn workload, sửa bản dẫn xuất trước
bàn giao. Parse/schema/hash/link checks không kiểm được hai lỗi semantics này;
không dùng chúng thay đối chiếu nội dung hoặc làm bằng chứng runtime.

## Caps, quyết định phạm vi và tiếp tục

Giữ count/rate/time/size/resource caps, chia thành các lượt hữu hạn trong authority
còn hiệu lực; không tự nâng budget để khép mọi unknown. Ngân sách agent tự chọn,
fixture khó, thiếu role hoặc lợi ích thêm thấp không cấp quyền giảm nhiệm vụ gốc.
Khi gate yêu cầu dừng, stop/terminal/passive settle/readback/cleanup đúng contract
cho producer bị ảnh hưởng. Với lỗi/prerequisite cục bộ còn khắc phục được, thực hiện
[chẩn đoán → sửa → kiểm chứng → tiếp tục](local-remediation-and-continuation.md)
trước khi quyết định kết thúc nhiệm vụ. Thiếu capability/proof cần đánh giá đường
hiện có hoặc bản bổ sung hẹp trong scope, không chỉ ghi gap rồi dừng. Chỉ dừng
**giai đoạn đang chạy** ở partial/blocked khi budget hợp lệ đã hết hoặc sau kiểm
tra/khắc phục không còn cách tiếp tục trong quyền, contract và tài nguyên hiện có;
nêu việc đã thử, dependency bên ngoài và bước tiếp tục. Có thể kết thúc giai đoạn
đã hoàn thành để chuyển track theo kế hoạch sau điểm dừng an toàn, dù toàn
assessment còn mở. Blocker đã ghi rõ vẫn là nghĩa vụ chưa hoàn tất. Không retry
mù hoặc loop broad scan vô hạn.

Chỉ quyết định **rõ của user** mới giảm nhiệm vụ gốc: ghi phần bỏ, ảnh hưởng và
reference quyết định trước khi dùng scope mới làm tiêu chí hoàn tất. Không lấy im
lặng trước progress làm chấp thuận, không hỏi lại thao tác đã được phép. Thiếu quyền
chỉ chặn nhánh phụ thuộc; tiếp tục nhánh độc lập đủ điều kiện đã được giao. Trả alerts
sớm không cho phép dừng chỉ vì đã đủ file hoặc workload nhỏ đã terminal.

## Đối chiếu kết thúc

Bàn giao cục bộ có thể thực hiện ngay khi evidence đủ cho các alerts/observations;
không đợi mọi lifecycle/qualification/retest/fixed build nếu mục tiêu không yêu cầu.
Để gọi **nhiệm vụ hoàn tất**, mọi nghĩa vụ trong phạm vi phải được xử lý bằng evidence
đủ cho claim tương ứng, hoặc N/A có căn cứ/loại trừ rõ do user quyết định. Gap đang
blocked/not-run/inconclusive không biến thành nghĩa vụ đã hoàn tất vì có mô tả.
Nếu còn chúng, nói nhiệm vụ partial/blocked, nêu phần mở cạnh kết quả đã có.

Giữ năm raw status riêng và nguyên trạng; diễn giải mức hoàn thành nhiệm vụ trong
tài liệu hiện có. BOLA owner positives không che cross-owner inconclusive; policy
uncertainty khác capture failure. Zero alerts/findings không chứng minh an toàn;
hoàn tất kiểm thử cũng không là release sign-off. Không sửa evidence lịch sử để
khép dependency; Markdown không tạo implementation/runtime proof.
