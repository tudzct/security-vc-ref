# BOLA research — discovery tới direct-client handoff

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Với input product/backend mới, dùng [common multi-product workflow](multi-product-backend.md) trước. Source-only không cần environment/FE giả; source/control proof không là runtime qualification. Các hướng dẫn finalsource/CLI cũ bên dưới chỉ giữ compatibility trong scope đã nêu.

Đọc [runbook executable](../../../../zap-product-assessment/docs/bola-research-runbook.md) và progress baseline lịch sử 36 cases (historical dev artifact, not bundled). Đây là entry riêng, không sửa borrowed v1.4 thành writable, không thay authenticated DAST hoặc gọi direct findings là ZAP alerts.

PM đưa vị trí product: dùng shared discovery có provenance trước chọn adapter; tự kiểm source/spec/runtime/binding và inventory object/operation/policy/ID locations. Legacy research adapter dưới đây chỉ nhận local test finalsource; common path còn có recipe Spring orders và giới hạn riêng theo [multi-product](multi-product-backend.md). Không gán route finalsource cho product khác. Root MCP inventory/import/results/history có vai trò theo CAPABILITY_ROUTING; quyền BOLA direct không cấp crawl/import/active ZAP.

## Chọn ownership cases và đọc kết quả

Khi cần chọn thêm relation/state, tra [lựa chọn BOLA](product-extension-planning.md#bola)
và [fixture cho case đã chọn](product-extension-planning.md#fixture-chỉ-cho-case-đã-chọn).
Đây là lập kế hoạch có điều kiện, không ép populate mọi relation.

Nếu mục tiêu cần relation/state/collection/role sâu hơn, tra
ownership sâu (tài liệu lịch sử không đi kèm) và
policy provenance/checker (tài liệu lịch sử không đi kèm).
Race/multi-tenant chỉ là lựa chọn khi product cần và executor có proof tương ứng.

Với yêu cầu ZAP thông thường, BOLA là bổ sung khi được yêu cầu/chọn, không bắt
buộc. Nếu user yêu cầu cả ba track thì BOLA phải giữ object/action lõi trong trách nhiệm.
Trước chọn cases, đọc [hợp đồng phạm vi](assessment-scope-and-completion.md), derive
object–action–actor/relation–state từ discovery, rồi chia lượt trong caps: actor,
object/relation, ID ở path/query/body, action và state; owner positive, cross-owner,
disclosure và side effect phù hợp action. Không mặc định mọi role/tenant/filter/race
hoặc quan hệ dữ liệu phải được kiểm. Quyền gọi chức năng khác quyền trên từng
object; shared catalog không tự thuộc từng actor. Thiếu ADMIN không tự là gap
ownership. Null/unpopulated reference chưa chứng minh populated reference.

Khi ghi responsibility/N/A, dùng [quy tắc semantics từng nhánh](assessment-scope-and-completion.md#giữ-riêng-owner-của-object-và-quyền-của-actor):
quyền theo role trên object của nhiều owner không đồng nghĩa shared catalog hoặc
object không có owner; kiểm nhãn trong JSON cuối, không chỉ phần mô tả case.

Giữ order ownership/collection isolation khi là nghiệp vụ lõi có owner, kể cả cart
fixture dễ hơn. Lập DAG cụ thể tới order (catalog/stock được phép → cart → checkout
→ order state → detail/list/cancel → post-state/retention) trước khi gọi blocked.
Với case áp dụng, giữ owner-positive, cross-owner, returned-data disclosure và
post-state cùng anonymous/nonexistent controls cần phân biệt ownership/auth/not-found.
Xem owner binding/reference của create theo contract thật; foodId shared catalog
không thành owner object, không bịa cart-owner route. Omission chiều đối xứng/state
quan trọng cần lý do có căn cứ hoặc giữ mở, không nhân mọi tổ hợp vô hạn.

ByteMe lịch sử: ba owner positives matched, hai cross-owner unknown-projection vẫn
inconclusive; không “pass 3/5”, không “không có BOLA”. Order chưa lập plan không là
blocker đã chứng minh. Tiếp tục nhánh độc lập đủ điều kiện, giữ nhiệm vụ partial/blocked
khi còn nghĩa vụ; chỉ user quyết định giảm phạm vi.

Trước campaign lớn, đối chiếu response/error envelope mẫu của case đã chọn nếu
có evidence/quyền; không thêm traffic preflight bắt buộc cho mọi run. Raw có
`fieldErrors` nhưng projection không nhận là lỗi tương thích recipe/checker,
không phải product thiếu response. Lỗi lịch sử thiếu field đã được sửa trong
`recipes/spring_orders.py:CAPTURE_FIELDS`; regression giữ unknown outer/nested fields
inconclusive, đồng thời phát hiện disclosure/side effect. `product_bola.py` truyền
allowlist vào capture; `product_checks.py` không nâng unknown-projection thành pass.
Đọc CHECKS mới theo lineage; không bỏ field, đổi expected hay sửa raw bằng tay.

Tách policy confidence/provenance, capture completeness và outcome. Source policy
có thể là hypothesis; tìm spec/requirement/contract sẵn có, chỉ hỏi câu policy
ảnh hưởng trực tiếp kết luận còn chưa giải được. Không bắt approval hình thức
mọi case, cũng không tự tạo `policyAcceptanceRefs` thay nguồn thật. Giữ gate policy
thực tế của executor. Capture failure cần sửa recipe/checker; policy uncertainty
cần nguồn kỳ vọng — hai việc không thay nhau.

Summary tách owner positives, cross-owner và các controls khác khi ảnh hưởng cách
hiểu. Ví dụ 10 matched không che 6 cross-owner inconclusive và 1 cancel-repeat
inconclusive. Dùng [handoff/triage](product-assessment-handoff.md) để nêu evidence,
expected/observed và nguyên nhân từng gap; direct finding không là native ZAP alert.

## Thực thi theo entry đã chọn

Trong scope đã cho tạo dữ liệu test và mutation, agent tự tạo receipt từ chỉ thị thật, chạy discovery → fresh A/B/owned fixtures → owner sibling positives → bounded cases → poststate/cleanup → offline verify → `ALERTS.json`, `RUN.json` và `evidence/` theo [hợp đồng bàn giao](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc); không bắt technical report riêng. Không hỏi PM IDs, URL hay credentials có thể tự chuẩn bị hợp lệ. Chỉ hỏi target binding/quyền/policy không tự xác minh được. Không chạy nguyên helper DB category lịch sử. Nếu user cấp riêng quyền DB prerequisite, xác minh backend configured DB_HOST→network IP và DB server identity độc lập, schema/FK, fresh actor identity; ghi table/column allowlist, row budget, intent và exact-ID ledger trước INSERT. Chỉ tạo prerequisite thiếu API; DB setup/observation không tính product API coverage. Thiếu binding thì blocked đúng nhánh, không đổi thành not-applicable. Nếu chỉ được đọc fixture cũ, dùng borrowed v1.4 đúng scope; mode mới hiện cần setup/mutation rights cho positives.

Entry thực, từ workspace:

```sh
zap-product-assessment/.venv/bin/python zap-product-assessment/scripts/bola_research.py --help
zap-product-assessment/.venv/bin/python zap-product-assessment/scripts/bola_research.py discover --output NEW_DISCOVERY_DIRECTORY
zap-product-assessment/.venv/bin/python zap-product-assessment/scripts/bola_research.py product-run --discovery NEW_DISCOVERY_DIRECTORY/BOLA_DISCOVERY.json --inventory NEW_DISCOVERY_DIRECTORY/BOLA_INVENTORY.json --receipt AUTHORITY_RECEIPT.json --output NEW_RUN_DIRECTORY
zap-product-assessment/.venv/bin/python zap-product-assessment/scripts/bola_research.py verify --run NEW_RUN_DIRECTORY
```

Giữ plan/inventory/source/target freeze và request budgets. Identity trước/sau từ protected subject, tokens in-memory theo actor; lost auth →stop/inconclusive. Timeout mutation →unknown + readback, không retry. Chỉ xóa account do run tạo có provenance và identity; thiếu DELETE API giữ user/goal với retention. Khi process chết cứng, credentials không recover: không tự replay; journal/fixture events là checkpoint incomplete, cần quyền và ownership mới trước hành động sau.

Bàn giao findings chi tiết và coverage dispositions; unknown control không biến thành pass. `verify` chỉ integrity/semantic consistency, không security/reviewer sign-off; raw client evidence không wire attestation. Khi yêu cầu product repeatability, cần hai fresh runs cùng build/logical cases; scan chọn lọc không mặc định mở pair/fault/lifecycle. Synthetic auth loss không natural expiry; fixed build chỉ là dependency khi yêu cầu remediation regression; thiếu populated fixture chỉ chặn case phụ thuộc. Chọn report theo scope/version/evidence và nối continuation/retry với baseline, không chỉ lấy folder mới nhất.

Historical baseline 21/10/2026: final-source product-D/product-E,36cases each; product-interrupted stops after2cases with confirmed account cleanup. Regression132/132 and9owned controls pass expected outcomes. See progress (historical dev artifact, not bundled) and tester handoff (historical dev artifact, not bundled). Zero findings in that executed scope; populated-fixture gap was later reduced by continuation below. These historical counts are not targets for a new assessment; fixed build/natural expiry unproved in that baseline. No mutation replay or reuse of prior credentials.

Khi cần retest/compare, dùng [B5](retest-and-version-comparison.md) cho đúng loại
bundle/logical cases; repeatability không remediation. Khi nhiều attempts cần
tổng hợp retention hoặc reconcile stop/unknown outcome, dùng [B6](retention-stop-and-recovery.md).
Known owner chưa enumerate đủ khác exact ledger; child-kill với controller sống
không là whole-session recovery. Không tự fault/cleanup/rerun để hoàn thiện report.

## Continuation branch và populated reference coverage

Giữ operation inventory, branch applicability, planned cases và executed outcomes riêng. Goals Saving không có category không loại Expense.category_id; accounts create cần source owner assignment/DTO whitelist. List/summary dùng implicit authenticated subject vẫn relevant. Chỉ not-applicable khi mọi branch không liên quan; tested một branch nhưng branch khác chưa kiểm thì partial. Inventory 1.0/bundles cũ đọc theo version lịch sử; không sửa bundle cũ.

Entry continuation `scripts/bola_continuation.py` dùng DirectClient/Journal/discovery hiện có; fixture DB hẹp tại `bola_research_db.py`, checker selected state/page riêng tại `bola_research_check.py` không import evaluate. DB prerequisites chỉ hai category/hai bill mới cho fresh A/B; API tạo accounts/transactions/goals; API cleanup accounts/cascade, exact bills DB delete, goals/users/categories thiếu API cleanup giữ có ledger. Payload ngoài biến tham chiếu phải hợp lệ, own positive tới business success. 400 có thể là ownership denial; status error vẫn phải kiểm side effect. Unknown projection là inconclusive, không pass sau khi bỏ field.

Khóa request/reference cases trước phát; bảo toàn từng phase plan và fixture checkpoint no-clobber. Nếu yêu cầu expanded repeatability, hai fresh expanded runs phải cùng source/build; pair 36-case lịch sử không thay thế. Chỉ mở fault workflow khi được yêu cầu/chọn và có quyền: owned proxy chỉ forward một mutation tới app rồi drop/hold response; hard kill chỉ runner child của run. Reconcile/readback không replay POST. Controller còn credentials in-memory khác recovery sau mất toàn session; natural expiry chỉ khi phiên thật thực hết hạn, không dùng token giả hoặc đổi TTL/clock.

Bàn giao delta so với 7 operations/36 cases lịch sử, branches/reference surfaces, setup/observation/test counts riêng trong `RUN.json`, một `ALERTS.json` và `evidence/` theo hợp đồng bàn giao; giữ cleanup/retention và các failure mode thực chạy. Direct findings không native ZAP/authenticated DAST; zero findings không toàn-product safe. Proof continuation tại checkpoint cần xem namespace và RUN/VERIFICATION; hướng dẫn này tự nó không chứng minh runtime.


## Continuation checkpoint đã lưu — 21/10/2026

Proof được chọn cho coverage continuation tại checkpoint này, supersede baseline đúng subset; không là runtime hôm nay hay target count của run mới: continuation progress (historical dev artifact, not bundled) and tester handoff (historical dev artifact, not bundled). Fresh product-A/B use the same frozen source/build/logical cases with distinct IDs:150 cases/398requests each,16/22 operations and22/22 relevant branches;6 operations not applicable. Actual product-failure has150 cases/407requests plus3 in-flight fault controls. Earlier derisk03 had144 cases and source had already advanced before resume; do not relabel it as the final pair.

POST56 cases/run: transactions32,goals16,accounts8, including foreign references, anonymous/nonexistent and property whitelist controls. Populated account PUT/DELETE, Saving/Expense goal PUT, collection/aggregate reads and14 transaction pages (limit2) use fresh related transactions/categories/bills. Category/bill DB provisioning stays4 prerequisite inserts after independent binding/schema/FK checks; it is not API coverage. Fault proof reconciles exactly one successful create for lost-response and SIGKILL child, denied0, no replay. Surviving controller memory is not whole-session recovery.

The checker at this saved checkpoint also corroborates fault intent/no ACK, exact forwarded request/actor/count/status/created ID and selected readback state; source receipt binds productLocation and explicit owned-client-fault permission.141 focused compatibility tests pass. Accounts/transactions/bills cleanup verified; retained users/goals/categories have exact ledger. No findings in this executed scope; source BOLA/direct-client/property authorization, not native ZAP or whole-product safe. Natural JWT expiry TTL3600s, fixed-build remediation and populated receipt relations remain unproved. Do not wait for expiry or require a fixed build to hand off current findings. See ALERTS.json, KNOWN_GAPS, REPEATABILITY and VERIFICATION in this namespace.
