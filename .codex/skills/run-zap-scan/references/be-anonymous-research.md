# Backend anonymous research

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Với input product/backend mới, dùng [common multi-product workflow](multi-product-backend.md) trước. Source-only không cần environment/FE giả; source/control proof không là runtime qualification. Các hướng dẫn finalsource/CLI cũ bên dưới chỉ giữ compatibility trong scope đã nêu.

Entry thực: `zap-product-assessment/scripts/be_anonymous_research.py`. Profile riêng
`be-anonymous-research/1.0`, plan `be-anonymous-research-plan/1.0`; discovery1.1 giữ
nguyên. Không chuyển qua authenticated compiler bằng actor/auth giả. Strict và các
track cũ giữ compatibility. Xem `--help` trên entry cho subcommands thực tế.

Định nghĩa: workload không gửi danh tính đăng nhập. Public login/register là API
được kiểm, token trong response giữ private và không tự truyền vào scan. Anonymous
cookie chỉ được admit theo contract tên/origin/provenance, không mặc định mọi cookie
đều là identity và không mặc định mọi cookie đều anonymous. Finalsource profile
hiện không cần cookie; native HTTP state tắt. Direct fixture/oracle có credential
là lane riêng, không cộng vào anonymous ZAP coverage.

## Trách nhiệm trước chọn workload

Đọc [hợp đồng phạm vi và hoàn tất](assessment-scope-and-completion.md) trước recipe.
Với assessment anonymous cả track, giữ mọi public operation nghiệp vụ và public
register/login đã biết; docs/health/error có căn cứ cần discovery, wildcard chỉ là
candidate chưa chứng minh endpoint sống. Mỗi operation cần baseline/input/validation,
dữ liệu trả về và kỹ thuật passive/active có căn cứ hoặc gap riêng. Protected-denial
là control, không cộng public business coverage; setup register/login không thay
assessment public auth. Food detail chưa lập workload không là thiếu capability.

Nếu common entry chưa admit active GET/query, vẫn lập baseline, input/filter và
fixture có nghĩa trong quyền/capability; xác minh đường admit khác đúng product nếu
có. Giữ mục tiêu active chưa đạt, không nói toàn ZAP thiếu GET/query hoặc dùng passive
để đóng mục tiêu active. Không tự chạy lockout/DoS hay mọi rule để tăng số lượng.
ByteMe là ví dụ offline: register, token, food list/detail/search đều còn trách nhiệm;
không hard-code danh sách này cho product khác. Chia lượt trong caps, giữ dependency
mỗi mục và tiếp tục phần độc lập đủ điều kiện; partial không là hoàn tất nhiệm vụ.

## Discovery và admission

Khi mục tiêu cần kiểm sâu hơn, tra [lựa chọn anonymous](product-extension-planning.md#anonymous)
và [fixture cho case đã chọn](product-extension-planning.md#fixture-chỉ-cho-case-đã-chọn).
Không tự mở campaign ngoài mục tiêu; scan nhỏ chưa xử lý hết nhiệm vụ vẫn phải
giữ lượt tiếp/gap, không là lý do dừng nhánh độc lập đủ điều kiện.

Sau reconcile toàn trách nhiệm, chọn campaign từng lượt trong caps; tách success baseline, validation-negative,
protected-denial và active campaign. Baseline cần dữ liệu hợp lý cho nhánh cần
kiểm; negative baseline hợp lệ nếu đích là validation. Với login, không bắt mọi
campaign phải login thành công, nhưng phải phân biệt validation chặn sớm với xử lý
credential. `email` bị fuzz trong khi `password=null` chỉ chứng minh validation,
không chứng minh tới truy vấn tài khoản/sink SQL. Trường không fuzz giữ giá trị có
nghĩa với nhánh đã chọn. Public search cần baseline input hợp lệ trước suy độ sâu
payload. Không mặc định tăng rules/strength/request count để bù input kém giá trị.

Đầu tiên [product discovery](product-discovery.md), đọc source/deployment/spec mới.
Không dùng report cũ làm binding/fixture inventory. Mỗi operation có disposition,
method/template và concrete path riêng. Backend-only không cần UI/direct origin
trong compiler. Adapter Docker HTTP có rejection rõ cho HTTPS scanner/protocol
chưa hỗ trợ; không quảng bá metadata tổng quát thành qualification mọi product.

Finalsource qualification recipe xác minh labels/image/network/StartedAt, proxy
config và TLS certificate hiện có; so source literal Nest routes/protection với
OpenAPI sống. Có source conflict thì chặn trước setup/provision. Docs, public
success/validation, protected denial và protocol controls được ghi riêng. HEAD/CORS
chỉ là protocol controls, không là business execution. GraphQL/SOAP chưa quan sát
không được ghi supported hoặc đã kiểm.

Plan khóa exact binding/origin, discovery hash, concrete cases/expected schema,
finite fixtures/retention, quyền public/denied mutation và active, selected rules,
JSON fields và count/rate/time/size caps. Không admit public mutation/active chỉ vì
`userRequest` không rỗng. Kiểm plan/source/binding drift trước work mới. Đổi scope
phải tạo plan mới, giữ failure evidence của plan trước.

Khi chọn qualification `product-run` finalsource, recipe kiểm toàn bộ method/path
và protection semantics được hỗ trợ trước tạo fixture; route ngoài recipe bị chặn,
muốn mở rộng cần task adapter riêng. Recipe này gồm login attempt policy từ ba
settings không bí mật của deployment đã bind, số lần sai hữu hạn trên weak-password
fixture mới, sau login thành công rồi thử đúng password sau threshold. Đây là
proof lockout onset, không là proof hết thời gian khóa/timing. Giữ admission đó
khi dùng entry này; nếu cần subset mà entry không nhận, ghi tool dependency.
Trong scan chọn lọc nói chung, login policy/rate limit chỉ là candidate khi liên
quan mục tiêu; không bắt lockout mọi product hay dùng threshold finalsource làm
quy tắc chung. Negative cases đã chọn kiểm JSON error envelope; so known/unknown
login bằng semantic message khi case yêu cầu, bỏ timestamp khi so.

## Thực thi và recovery

Concurrency1, proxy guard exact method/path/query/body. Active chỉ thay các JSON
fields được khóa; fields còn lại giữ nguyên, gồm email thuộc run. Guard không follow
redirect, chặn credential headers/body/query/cookies identity, giữ app/guard/failed
responses riêng. Guard cung cấp request/response và campaign attribution; native
per-message rule attribution không có thì ghi unavailable.

Tái dùng `DockerRuntime`, `Journal`, `MCP` transport và `read_report`. Anonymous JSON
POST active dùng native ZAP `ascan.scan(method,postData)` có admission riêng vì
guided interface hiện buộc explicit method/body phải có authSessionId. Không bypass
authenticated admission, không giả authSessionId. MCP vẫn có client API-key trong
namespace riêng không publish host port, phục vụ reports/chunk readback. Source/image
pins và native version/add-ons/policy/vector readback là các evidence khác nhau.

Journal intent → pending-start → native ACK/id → polling → terminal. Lost ACK đọc
inventory namespace riêng rồi reconcile; không retry start/POST mù. Cancel/timeout
đặt STOP guard, stop đúng native IDs, ghi terminal/stop latency/in-flight, passive
settle và export partial evidence. Deadline execution không khóa stop/report/cleanup.
Cleanup đúng scanner containers qua owner labels/IDs/image, không shared stop-all.

Khi đọc lại nhiều attempts hoặc cần giải thích cap/stop/lost ACK, tra
[retention/stop/recovery](retention-stop-and-recovery.md). Monitored cap không là
hard quota; `recover` là scanner cleanup có tác động, không audit read-only.

Resource profile riêng bounded research: reserve2GiB, cap artifact128MiB và đo
headroom trước/during; không được gọi đây là W4 calibrated operational admission.
Thiếu resource thì dừng workload, không prune/evidence deletion hoặc hạ gate.

## Commands

Từ assessment package, Python `.venv` hiện có:

```sh
.venv/bin/python scripts/be_anonymous_research.py --help
.venv/bin/python scripts/be_anonymous_research.py discover --output /absolute/new-discovery
.venv/bin/python scripts/be_anonymous_research.py product-run --discovery /absolute/new-discovery/PRODUCT_DISCOVERY.json --output /absolute/new-product-run
.venv/bin/python scripts/be_anonymous_research.py verify /absolute/new-product-run/native
```

`product-run` chỉ là qualification recipe finalsource, không là default product
khác. Nó khóa SETUP_PLAN trước finite direct fixtures; scan plan có concrete IDs
sau setup. API DELETE chỉ own account sau owner read và kiểm absence. User/goal
không có API DELETE thì retention, không tự xóa DB. Failed setup phải reconcile
intents/responses và cleanup exact owned ID, không tạo lại mù. Lệnh recovery chỉ
stop/cleanup namespace, không tiếp tục mutations hoặc bỏ binding gate.

Nếu mục tiêu là functional qualification, cần hai fresh runs cùng implementation
pins và một interrupted run theo contract tương ứng. Scan thường không mặc định
chạy pair/interruption/controls để trả alerts. Vulnerable/fixed control fixtures
chỉ chứng minh selected technique, không là product fixed-build regression.
Fixed product build chỉ là dependency khi yêu cầu remediation regression; chưa có
vẫn bàn giao alerts đủ proof. Independent review luôn tách.

Nếu câu hỏi là retest finding/so phiên bản, dùng [B5](retest-and-version-comparison.md):
historical pair + supplement không thành full final-version qualification hoặc
product fix; chỉ so/retest subset tương thích và giữ phần chưa kiểm unresolved.

## Evidence và bàn giao

Giữ full chunk/EOF/codepoint offsets/hash; export messages/alerts có pagination,
kiểm count/duplicate/missing refs. Reconcile report details và snapshot; snapshot-only
không bị bỏ và không được bịa response. Rule enabled/start/terminal/request counts
không tự chứng minh rule/vector exercised. Guard blocks giữ unexercised. Protected
401 chỉ chứng minh denial cho exact request; post-state nếu muốn kết luận không
mutate, và oracle riêng chỉ bao phủ dữ liệu đã đọc.

Ví dụ transaction thiếu category nhận 401 là exact-request denial, chưa là
DTO-valid/business-valid denial hay proof không side effect. Không ép DB fixture
để khép optional denial case; ghi fixture gap và ảnh hưởng. Không mượn quyền DB
từ track khác. Triage từng nhóm theo [hợp đồng bàn giao](product-assessment-handoff.md#triage-alert-theo-bằng-chứng).

Bàn giao theo [hợp đồng tối thiểu](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc):
`ALERTS.json` duy nhất giữ native classification và agent triage riêng; `RUN.json`
tổng hợp expected/observed coverage, verification, cleanup/retention, pins và gaps;
`evidence/` giữ bằng chứng hoặc references tới raw reports/HTTP private. Chỉ thêm
bước tái hiện khi có cơ sở/cần để kiểm alert, không bắt folder technical/report riêng. Raw login/register có password/token/PII,
private local0700/0600; chia sẻ synthesis đã giảm dữ liệu. Không publish nguyên folder.
Legacy `run_finalsource_native.py` vẫn là bounded GET helper; giới hạn đó không
được dùng làm giới hạn toàn track mới. Không sửa bundle sealed lịch sử.
