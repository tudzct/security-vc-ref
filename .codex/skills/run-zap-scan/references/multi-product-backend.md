# Multi-product backend: discovery, recipe và thực thi hữu hạn

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Dùng cho `be-anonymous`, `be-authenticated`, `bola-ownership` khi input là vị trí product. Không lấy facts từ runbook của product khác. Không yêu cầu frontend cho backend-only. Workflow mới ở assessment; scanner native JSON-bearer nhận mapping từ cấu hình, không cần sửa scanner chỉ vì đổi route/envelope.

## Entry thật và phạm vi

Chọn luồng/input có giá trị theo [workload và triage](product-assessment-handoff.md#2-chọn-workload-và-thực-thi-trong-phạm-vi).
Trước chọn workload, đọc [hợp đồng phạm vi](assessment-scope-and-completion.md).
Inventory có provenance và nhiệm vụ user/discovery khác workload executor admit.
Reconcile recipe với mọi nghĩa vụ thuộc track; phần chưa chọn vẫn có kế hoạch/gap,
không tự mở mọi kỹ thuật/BOLA/lifecycle/fault. Ba track được giao giữ public/protected
business và object ownership lõi. Giữ gates; subset chưa được admit là dependency,
không bypass direct call hoặc giảm nhiệm vụ để hết rejection. Với lỗi/thiếu sót
cục bộ của entry/adapter, phải [chẩn đoán, sửa và kiểm chứng để tiếp tục](local-remediation-and-continuation.md),
không coi capability checkpoint là lý do đủ để dừng ngay. Chỉ chạy sau khi guard,
proof và admission thực sự đủ cho đúng product/profile.

Nếu cần thêm luồng/input, dùng [kế hoạch mở rộng](product-extension-planning.md)
để chọn theo giá trị/capability/chi phí. Kiến thức schema dùng chung không chuyển
quyền DB, credential hay fixtures giữa track/run; không provision cho vector chưa admit.

Từ workspace, dùng Python `.venv` của assessment với script `zap-product-assessment/scripts/product_assessment.py`. `--help` là contract CLI thật. Recipe allowlist ở `src/zap_assessment/recipes/`; chọn **tường minh** `spring-orders/1.0`, `finalsource-ledger/1.0` hoặc `archive-control/1.0`. Recipe archive chỉ dành owned synthetic control, không là product scan thứ ba. Registry không suy product từ tên folder. CLI cũ vẫn có phạm vi legacy finalsource và giữ nguyên nghĩa evidence; common entry không gọi setup/discover legacy ngầm.

1. Đọc source/spec của vị trí được yêu cầu; thu method/template/protection/auth/fixtures/policy có nguồn. `product_discovery.py validate` vẫn chỉ validate. `product_assessment.py discover --product PRODUCT --recipe RECIPE --output NEW.json` mới thu source candidate. Spring reader hỗ trợ tập annotation trực tiếp đã được review và đối chiếu 18 mappings; không là parser Spring tổng quát. Product khác dùng `--observations reviewed.json`: agent đọc source và tạo observations chứa relative source paths + sha256, operations/auth/fixtures có evidenceRefs. Không bắt PM điền routes/token pointer/IDs mà agent suy hoặc tạo hợp lệ được.
2. Thiếu deployment: giữ `product-source-candidate/1.0`, `stage=source-only`, environment/binding=null và origins rỗng. Không đổi thành environment giả để validate discovery 1.1. `status` trên candidate không Docker/network/login; `templates` xuất workload hữu hạn/DAG/dependencies. Candidate và templates chưa là execution plan.
3. Khi có deployment, tạo input `materialize --candidate ... --deployment ... --output NEW.json`. Deployment có source provenance (`kind=deployment/runtime`, hash/location), environment, binding, origins và selection. Inspector độc lập kiểm selection thực. Selection cho transport `docker-http/1.0` gồm container, environment (Compose project), network, port và expectedBinding (containerId/imageId/startedAt/networkId/address). Không đọc env values. Published direct lane chỉ nhận loopback; scanner lane giữ IP và toàn bộ aliases đã quan sát. Không cần FE/nginx/cert. Proxy/TLS/remote chưa có inspector tương ứng thì reject transport cụ thể; không tắt TLS hoặc tự nhận proxy đúng backend.
4. `plan --product ... --discovery ... --recipe ... --track ... --selection ... --authority ... --workload ... --run-id ... --output NEW.json`: kiểm nguồn, recipe, operation subset, authority/time/binding và transport trước setup. Giữ inventory đầy đủ và gaps; operation có route/protection mới không tự được chạy. Workload mẫu do recipe/agent tạo, không phải công việc PM phải làm. Auth workload có seed/attack inputs đóng băng; mutation cần post-state oracle riêng. Plan cất implementation/recipe/discovery/authority hashes, giữ origin order và file drift checks.
5. `prepare --plan ... --selection ... --output NEW_DIR` chỉ provision fresh actors bằng API theo role recipe cho phép; register không tự tạo EMPLOYEE/ADMIN. Fresh subject lấy từ register response độc lập, sau đó protected JSON kiểm đúng actor. Secrets chỉ ở private actor file 0600. Setup/direct/oracle counts không cộng ZAP coverage. `business-fixtures` cần plan riêng, private actors và dedicated catalog ownership/authority; receipt lịch sử không cấp quyền sửa stock/dữ liệu sẵn có.
6. `run --plan ... --selection ... --output NEW_DIR` chọn executor theo track. Auth/BOLA nhận `--actors` private; auth thêm `--jar --jar-pin`. Pin kiểm JAR digest, provider/config compatibility và source reference; không gọi reference source là bằng chứng binary đã rebuild. Chỉ build Java nếu thật cần artifact mới. Alert dẫn xuất hiện có dùng `pm-alerts/1.0`; raw private. Bàn giao theo [cấu trúc tối thiểu](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc): một `ALERTS.json`, `RUN.json` tổng hợp và `evidence/`; không yêu cầu thêm bản alerts/report từng track.

## Quyền là input, không phải recipe

Authority khai issuer, `scopeOrigin=explicit-user-authorization`, authorizationRef tới chỉ thị thật, notBefore/notAfter, productLocation, environment, bindingSha256, tracks, operationIds và permissions. Đây là bản khóa phạm vi để đối chiếu, **không phải attestor hoặc nguồn cấp quyền**. Agent phải xác minh chỉ thị người dùng thật còn hiệu lực đúng deployment và operation; không auto-set quyền vì receipt không rỗng, tên product hay report cũ. Quyền source/control trong yêu cầu triển khai không mở traffic product.

Native research phải được chấp nhận retention rõ ràng (`secretPersistenceAccepted`), đúng profile; strict admission/historical proof giữ nguyên. Synthetic control chỉ dùng secret của fixture do runner sở hữu. Không đọc credential values của product để kiểm tra readiness. Thiếu quyền chặn traffic phụ thuộc; tiếp tục source/refactor/tests/docs.

## Nghĩa từng track

- Anonymous không có actor giả, token/session/cookie identity. Public login là operation có thể kiểm, response token không truyền vào scan. Giữ native JSON POST active đã admit; fields/rules/budget hữu hạn. Guard response không là application coverage; enabled không là exercised. Campaign và readback/terminal/passive/partial evidence dùng AnonymousRun hiện có.
- Authenticated dùng ResearchRun, JSON-bearer mapping từ discovery, `authSessionId` và protected subject continuity. Protected native history + IDs + terminal/passive/report chunk EOF/hash mới là DAST proof. Direct setup/business/BOLA không thay native traffic. Positive status không tự chứng minh post-state; mutation cần oracle đã khóa, lane riêng, không replay khi lost ACK.
- BOLA mới dùng `product-bola-observations/1.0`, actor refs/roles động và expected policy khóa trước observations. Success 200/201/204 hoặc transition CANCELLED/soft-delete lấy theo operation. Checker đọc observations/expected, không gọi executor evaluate hoặc tin pass flags. Source policy là hypothesis; chưa có policy độc lập/acceptance thì verdict inconclusive, kể cả HTTP phù hợp. Projection chưa biết, missing pages hoặc denial chưa kiểm state cũng inconclusive. Findings nguồn direct, không ghi ZAP alert.

## Spring orders source recipe

Login `/api/auth/token` → `/accessToken`; fresh register cần phone/confirmPassword → `/id`. CUSTOMER identity candidate cart `/userId`; không áp cho role không có quyền cart. CUSTOMER cross-owner và EMPLOYEE đọc order phải theo action/state; ADMIN không kế thừa ngầm. foodId là catalog reference dùng chung; cartItemId thuộc cart. DAG dedicated food/stock → cart → order, checkout 201 và hai payload DINE_IN/DELIVERY; kiểm stock/snapshot/cart clear. Cancel giữ CANCELLED, hoàn kho một lần; không đòi GET404. Pagination `content/page/size/totalElements`, queue employee riêng; 429/Retry-After không dùng ngưỡng finalsource.

Đây là recipe source-derived, không là chứng nhận source policy đúng hay runtime qualification. Nếu thiếu build/dependencies/DB schema/config/RSA key references/deployment/binding/quyền/role credentials thì ghi dependency cụ thể. Không tạo build/DB/product thay thế và gọi đó là runtime example. Catalog có sẵn không mặc nhiên được phép sửa.

## Recovery và mức bằng chứng

Mỗi action có allocation duy nhất và Journal; unknown ACK không replay. Reconcile bằng read đúng scope, stop chỉ IDs thuộc run; cleanup cần exact ledger/creation evidence, ownership và durable pending/ACK. Unknown cleanup giữ để reconcile; không prune/down-v/reset/stash. Readers v1.0/v1.1, research 1/2.0/2.1, anonymous v1, BOLA legacy và continuation giữ nghĩa.

Ghi riêng source-discovered, compiler-supported, owned-control-tested, product-runtime-qualified, theo từng track/subset. Hai fresh cùng pins + interrupted proof chỉ dùng khi tuyên bố qualification tương ứng. Status hoặc verifier exit0 không là security pass/approval. Giữ năm trạng thái execution/evidence/security/cleanup/gate độc lập. Có alert thật đủ proof thì bàn giao ngay; không chờ fixed build hoặc JWT hết hạn. Chưa scan product thì không tạo native alerts/report giả; danh sách tổng hợp có thể rỗng, RUN ghi rõ chưa có traffic và phần chưa kiểm.

Đối chiếu implementation/capability hiện hành trong `zap-product-assessment/docs/multi-product-backend.md` và namespace checkpoint mới của lượt triển khai; không lấy snapshot qualification làm quyền vĩnh viễn.

## Capability native active và continuation

Common BE-auth giữ GET/query; `native-flat-json-update/1.0` bổ sung PUT/PATCH với
flat JSON object, đúng một mutable scalar do recipe khai báo, các reference còn
lại cố định. Workload product cần `nativeBodyProof` trỏ proof/hash controlled fixture
đúng implementation pins, owned object và transition oracle cho accepted/rejected
responses. `nativeControl` chỉ dành fixture có ownership từ inspector độc lập.
Nested/array body, POST/DELETE active, path/header, queue và strict vẫn chưa được
admit theo capability này. Seed mutation không phải active coverage. Đọc proof
thực tế để biết method/rule/shape đã delivered; registry không tự mở capability.

`import-actor --plan ... --selection ... --credentials PRIVATE_0600 --output NEW`
nhận credential có sourceEvidence pin subject/role độc lập. Recipe phải có
`protected-json-subject-role/1.0` với protected JSON subject và role pointers;
import kiểm identity, anonymous/invalid-session controls rồi native monitor kiểm
lại subject/role. JWT/login/public200 không thay protected proof. Role chưa có
strategy vẫn reject trước login; không lấy identity của role khác làm fallback.

`reconcile --responsibilities ... --observations ... --prerequisites ... --output NEW`
chọn case còn thiếu evidence và đủ prerequisite riêng. `continue-plan` nhận
continuation/allocation rồi tạo plan mới hữu hạn; không scheduler, không tự sinh
mọi tổ hợp. Outcome unknown phải reconcile allocation/state trước retry. Body/role
blocker chỉ chặn case phụ thuộc. `handoff --lineage ... --output NEW` tổng hợp các
handoff có hash và units đã chọn, từ chối units trùng retries, giữ raw status từng
run và không nói mọi track vừa rerun. Đây là output nguồn hiện có, có thể sinh file từng track; không là hợp đồng bàn giao bổ sung và không yêu cầu sửa CLI. RUN tổng hợp giữ lineage và references; không bắt tạo lại các file đó. Case outcome/policy/coverage giữ riêng.

Checkpoint implementation/proof mới dùng
`test-artifacts/assessment-resume-20261023T085641Z/`; xem REPORT_VI.md và
CAPABILITY.json để biết trạng thái từng nhánh. Controlled fixture khác cấu trúc
không là product thật thứ hai, không thay ByteMe traffic. Kiểm source/pins/authority
hiện tại trước execution; không sửa proof frozen để khớp source mới.

## Identity có chữ ký và protected probe

`signed-jwt-protected-probe/1.0` là strategy research bổ sung tường minh trong
recipe, không thay protected JSON subject/role mặc định. Common `import-actor` cần
`actorRole` đã khóa, subject/role có nguồn độc lập với login/JWT, public RSA key
được đọc từ deployment đã bind và provenance/hash của key. Không tự tin key trong
JWT hoặc từ URL do token chỉ định; issuer/audience/role claim lấy từ recipe đã review.

Native provider và runner kiểm RS256, key>=2048, signature, issuer/audience,
sub/role, iat/exp/nbf cùng GET protected probe đúng origin/path và response marker.
Anonymous/invalid phải401. Probe403 chỉ chứng minh authenticated denial khi token
trên chính request đã qua các kiểm tra trên; không là business success. Collector
kiểm credential trên HTTP observations, giữ riêng status0/no response là metadata
hoặc outcome chưa chứng minh và không cộng vào coverage. Credential swap phải bị
chặn trước producer; mất protected auth trong native phải latch/stop đúng IDs.

Strategy chỉ được gọi runtime-qualified khi có native controls và đúng product
run/readback. Unknown key/issuer/role/mapping/probe hoặc thiếu independent subject
source vẫn fail closed. Key/provenance/plan drift cần fresh import/plan; không sửa
frozen proof. Native JSON/body vẫn cần proof riêng, không mở queue/strict/path/header.
Proof implementation nằm trong `test-artifacts/assessment-identity-20261023T094019Z/`;
đọc STATUS/REPORT và claim-to-evidence, không lấy tên strategy làm admission.
