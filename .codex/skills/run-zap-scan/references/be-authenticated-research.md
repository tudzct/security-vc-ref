# Native backend authenticated research

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Với input product/backend mới, dùng [common multi-product workflow](multi-product-backend.md)
và discovery có provenance trước. Backend-only không cần FE; source/control proof
không là runtime qualification. Áp dụng [workload/triage và handoff](product-assessment-handoff.md#2-chọn-workload-và-thực-thi-trong-phạm-vi)
cho scan chọn lọc. Không buộc qualification toàn track để trả alert đã có evidence.

## Trách nhiệm trước chọn workload

Đọc [hợp đồng phạm vi và hoàn tất](assessment-scope-and-completion.md). Assessment cả
track giữ mọi protected operation đã biết, input query/body/path, role và state quan
trọng. Mỗi mục có kỹ thuật/độ sâu phù hợp, dependency và evidence/gap; một request hay
empty cart/order list không đại diện populated. CUSTOMER không đại diện EMPLOYEE/ADMIN.
Tìm nguồn credential/fixture hợp lệ trong scope, ghi nguồn đã kiểm và phần còn thiếu
cùng route bị ảnh hưởng; không forge token/role/sửa DB. Tiếp tục CUSTOMER đủ điều kiện.

ByteMe minh họa: cart read/add/update/delete; checkout, order list/detail/cancel/
confirm/status; food administration. Giữ order fixture DAG và các role còn thiếu,
không chỉ query page/size. Body bị reject là dependency công cụ, vẫn trong nhiệm vụ;
query alerts trả ngay và tiếp tục nhánh độc lập, không fallback finalsource/direct.
Lifecycle expiry/refresh/revoke có applicability theo mục tiêu/contract; chưa kiểm
phải ghi đúng, không chờ TTL mới trả alerts và không coi identity monitoring là lifecycle.
Còn nghĩa vụ chưa đủ evidence thì nhiệm vụ partial/blocked dù raw run completed.

## Chọn executor và capability

Khi cần chọn thêm input/write-readback, tra [lựa chọn authenticated](product-extension-planning.md#authenticated).
Query/body/path/header là các vector riêng theo admission; hướng dẫn mở rộng không
thêm delivery proof hoặc biến path seed thành active path fuzz.

Contract `be-authenticated-research/1.0` cần người dùng chấp nhận rõ local native
credential retention; không tự chọn research thay user. Strict historical gates
và evidence giữ nguyên. Profile không tự admit mọi method/vector hoặc buộc chạy
hết API/lifecycle/business/repeatability/regression.

Common `scripts/product_assessment.py` dùng ResearchRun, GET/query và capability
flat JSON update có điều kiện theo [proof/admission hiện hành](multi-product-backend.md#capability-native-active-và-continuation).
PUT/PATCH cần controlled native proof đúng source pins, một mutable scalar từ recipe,
owned fixture và transition oracle. Không mở mọi body/method sau một ca pass.
Seed/business direct vẫn không phải active body fuzz.

Entry research riêng `zap-product-assessment/scripts/be_authenticated_research.py`
có adapter finalsource và historical native POST/PUT body proof trong
tester report 21/10/2026 (historical dev artifact, not bundled).
Đọc `--help`, source và scanner `docs/scanning/BE_AUTHENTICATED_RESEARCH.md` trước
execution mới. Chọn rõ `--adapter finalsource --discovery PRODUCT_DISCOVERY.json`;
không truyền discovery vẫn là CLI v1 lịch sử, không là proof discovery. Manifest
1.1/plan 2.1 giữ research assurance; schema/admission cũ và strict không đổi.
Không dùng finalsource làm fallback cho ByteMe/product khác hoặc suy historical
proof portable sang common. Registry labels không bypass `require_p0_mode`.

Nếu luồng chính cần body mà executor thiếu, bàn giao query alerts có giá trị và
nói assessment chỉ đạt subset, mục tiêu body chưa đạt do công cụ thiếu
implementation/proof. Không quy lỗi cho product/quyền user, không dùng direct
helper hoặc anonymous body thay authenticated ZAP active body. Entry không nhận
subset mong muốn thì ghi dependency, không tự gọi ZAP/wrapper vượt admission.

Entry finalsource `run` hiện dựng business/fixture recipe cố định, gồm DB category
helper, không có cờ workload tùy chọn. Các receipt/authority literal lịch sử trong
`research_product.main` không cấp quyền cho lần mới. Chỉ dùng khi toàn phần công
việc entry sẽ làm khớp quyền hiện tại; nếu cần body subset nhỏ hơn hoặc authority
input khác, ghi dependency adapter/entry riêng, không sửa receipt bằng wrapper.

## Thực thi phần đã chọn

Xác minh deployment/binding/source/image và quyền đúng product trước setup. Với
entry finalsource, xác minh `finalsource-zap-test`; chỉ build JDK25 hoặc provision
research ZAP/MCP khi công việc thực thi được giao thực sự cần. JSON flag chỉ bật
ở deployment research đúng scope; exact origin, in-memory/single-node/single actor,
queue rejection giữ nguyên. Dùng MCP prepare/validate và authSessionId native
transport; header credential scaffold không là injection proof.

Khóa operations/methods/owned IDs/rules/vectors, baseline/fixture và resource/stop
limits trước active. Bootstrap protected JSON subject từ independently created
fixture identity. Login success, token hay HTTP 200 đơn lẻ không chứng minh đúng
actor. Giữ protected traffic và monitoring subject/epoch trong lúc producers chạy.
Mất auth thì stop nhánh phụ thuộc, giữ partial history/latency/in-flight gaps;
không tính anonymous/401 thành authenticated coverage. Subsequent checks tránh
explicit login; auto-relogin chỉ khi contract cho phép và quan sát được, không gọi
nó là refresh. Restart cần prepare/validate handle mới.

Tách setup/identity/oracle, seed và active fuzz theo method/vector/actor và app/docs/
guard origin. Guard rewrite không là payload hữu ích tới product. 298 active
records có 37 guard rewrites không có nghĩa 298 app exercises; DELETE chỉ seed
không là active DELETE fuzz. Theo dõi post-state cần thiết của mutation case đã
chọn; 2xx+bearer không đủ proof business success. Không retry uncertain mutation/
start, reconcile đúng resource owned; không dùng shared stop-all.

Raw history/reports/config có thể chứa password/token, giữ private local. Terminal,
passive settle, JSON/HTML chunk EOF/hash readback và target/JAR/source/image/add-ons
vẫn cần theo contract. Dùng [triage từng nhóm](product-assessment-handoff.md#triage-alert-theo-bằng-chứng),
giữ năm execution/evidence/security/cleanup/gate riêng, không tự reviewer approval.

Khi cần theo dõi nhiều attempts, dùng [retention/stop/recovery](retention-stop-and-recovery.md):
stop records trong phiên không là whole-session credential recovery; scanner clean
không nghĩa đã xóa mọi fixture. Không mở fault/cleanup thêm cho mọi scan.

## Qualification và lifecycle khi được yêu cầu

Nếu cần retest finding hoặc so phiên bản, dùng [B5](retest-and-version-comparison.md).
Same-build research comparison và scanner controls không thay product fixed-build
retest; entry hiện có chỉ được dùng cho bundle/claim mà nó thật sự hỗ trợ.

Khi user chọn câu hỏi expiry/relogin/revoke hoặc phản ứng mất auth, tra
auth lifecycle theo mục tiêu (tài liệu lịch sử không đi kèm)
và giới hạn entry hiện có (tài liệu lịch sử không đi kèm).
Không là gate cho scan thường; direct expiry check không chứng minh native monitor.

Hai fresh product runs cùng pins/logical scope và một interrupted run dùng cho
qualification tương ứng, không là sequence bắt buộc scan thường. Detection controls
vulnerable/fixed fixture khác product A→B remediation regression. Natural expiry,
native loss/relogin, refresh/revoke, fixed product build và repeatability chỉ mở
khi mục tiêu hoặc contract đã chọn yêu cầu; không tự đợi TTL để bàn giao alerts.
Thiếu proof giữ pending/not run đúng nghĩa, không đổi historical verdict. Một mốc
expiry đã qua không chứng minh đã quan sát; không có API refresh/revoke là
applicability evidence, khác test pass hoặc expiry chưa thực hiện.

## Protected identity khi response không echo caller

Đọc [signed identity/probe](multi-product-backend.md#identity-có-chữ-ký-và-protected-probe)
khi recipe đã khảo sát không có protected caller JSON. Đây là kết hợp independent
subject/role provenance + deployed pinned signing key + signature-verified native
wire token + protected application probe/controls; JWT claims, login hoặc public200
riêng lẻ vẫn không đủ. Không dùng owner của object hoặc historical actor làm caller.
Nếu dùng read-only DB observation làm nguồn subject độc lập trong phạm vi được giao,
khóa DB/backend binding, chọn đúng các principal cần kiểm, không đọc password/hash
và không DML/DDL. Nguồn chỉ là preparation/identity, không là native app coverage.

Mỗi actor có workload/authority riêng. Signed strategy của một actor không mở các
role hay operation khác; role label và marker thuộc recipe, concrete subject/key/
objects thuộc plan/private references. Wire audit/producer terminal/report readback
và post-state vẫn bắt buộc cho claim tương ứng.
