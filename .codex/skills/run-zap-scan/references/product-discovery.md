# Khám phá product dùng chung

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Với input product/backend mới, dùng [common multi-product workflow](multi-product-backend.md) trước. Source-only không cần environment/FE giả; source/control proof không là runtime qualification. Các hướng dẫn finalsource/CLI cũ bên dưới chỉ giữ compatibility trong scope đã nêu.

Áp dụng trước chọn executor cho fe-anonymous, be-anonymous, fe-authenticated,
be-authenticated và bola-ownership. Đầu vào là vị trí product, deployment được
chọn và quyền hiện có. Không dùng adapter hoặc report product cũ để điền facts.

Đường dẫn product đủ để bắt đầu: kiểm tồn tại/loại, phân biệt checkout product với
checkout scanner, rồi đọc source identity, config deployment, origin/base path và
binding thực tế theo nguồn có thể xác minh. URL/định danh môi trường vẫn nhận khi
có bằng chứng binding. Docker context/daemon, ownership/health/image chỉ kiểm như
prerequisite khi deployment hoặc executor sắp dùng Docker. Scanner/profile/capability,
scope/resource, auth/fixture kiểm theo track đến lượt; không đặt gate chung cho năm
track. Source discovery tiếp tục khi chưa có deployment, Docker hoặc auth; ghi đúng
phần chưa xác minh. Đầu vào sai hoặc target/binding mâu thuẫn thì không gửi traffic:
báo ngắn đã kiểm, điều sai/chưa rõ và đúng thông tin cần user sửa/cung cấp; chỉ hỏi
phần không tự xác minh được. Lỗi công cụ cục bộ xử lý theo
[khắc phục](local-remediation-and-continuation.md), không tự đổi môi trường.

Tự chọn nguồn: deployment/config và source/routes, OpenAPI/tài liệu, UI hoặc
traffic trong scope. Source và OpenAPI không bắt buộc đồng thời. Thiếu cả hai thì
quan sát UI/traffic khi được phép hoặc ghi blocked; không bịa inventory. Không
nói đã mở UI nếu chỉ đọc source. URL trong spec không là quyền gửi traffic.

Với source-only chưa có môi trường/binding, giữ
`product-source-candidate/1.0` theo [common workflow](multi-product-backend.md#entry-thật-và-phạm-vi);
không bịa environment để validate manifest runtime. Khi đủ deployment evidence,
materialize và lưu PRODUCT_DISCOVERY.json theo `product-discovery/1.1`. Schema chuẩn tại
`zap-product-assessment/schemas/product-discovery-v1.1.schema.json` của workspace.
Đọc schema khi tạo manifest; không cần đọc adapter để khám phá. Validator/CLI:
`zap-product-assessment/scripts/product_discovery.py validate --manifest FILE`.

Tái dùng `product`, `environment`, `binding`, `origins` và provenance của manifest
để xác định **product sign**: product identity ổn định cộng môi trường/binding kiểm
thử đã xác minh. Không dùng một mình tên folder/container/URL, không đưa secret vào
sign. Commit/build/image/version là pin của từng run. Nếu source-only chưa có
binding kiểm thử, đánh dấu sign chưa xác định và chưa trộn vào folder của deployment
đã biết; giữ source candidate ở nơi không ghi đè evidence cũ. Khi sign rõ, tìm
folder bàn giao của sign đó theo RUN/manifest trước khi tạo mới; cùng sign tái dùng
folder qua các chat. Khác sign hoặc binding còn mâu thuẫn thì làm rõ, không gộp.
Folder cũ không truy cập được thì hỏi user cách xử lý, không âm thầm thay chỗ.

- `sources`: id, kind (source/openapi/deployment/runtime/ui/traffic/authority),
  location (file:line hoặc observation), sha256 (null nếu không có), observedAt,
  confidence (high/medium/low). Confidence phản ánh nguồn thực thấy, không là
  security verdict. Các origins/operations/auth/fixtures cũng có confidence.
  Mỗi section/fact group và operation dùng evidenceRefs tới nguồn thực đã đọc;
  khi field có nguồn khác nhau, tách source IDs và giải thích trong semantics.
- `product`: location, environment là định danh ổn định lấy từ deployment binding
  (không đặt một đoạn mô tả vào trường này), environmentEvidenceRefs, description
  tùy chọn cho diễn giải, binding (containerId, imageId, startedAt,
  networkId, address; null nếu chưa xác minh), origins có url, role
  (scanner/direct/ui/documentation), accessFrom, authorized, bindingVerified,
  confidence và evidenceRefs. `scanner` dùng accessFrom=scanner-network; `direct`
  dùng orchestrator-host (client chạy từ host, không tự resolve Docker DNS); `ui`
  dùng browser. `documentation` ghi accessFrom theo nơi đã lấy tài liệu thực tế.
  Một service có thể có alias tương đương; ghi alias đã xác minh, không đoán tên
  executor yêu cầu. Origin host qua reverse proxy cần source config proxy và
  published port/runtime binding, không suy từ chỉ một port UI. Đọc public config
  cần thiết (.conf, Dockerfile/Compose) hoặc ghi gap, không lờ nguồn bị thiếu.
  Phân biệt origin scanner thấy được và host/UI origin; xác minh labels, image,
  network/alias/mount/port và nguồn config trước đánh dấu verified. Không chọn
  production ngầm hoặc ghi secret từ inspect/env.
- `operations`: id ổn định, method + pathTemplate riêng, protected, semantics,
  input (required fields, query, responses/validation tìm thấy), evidenceRefs.
  Template `{id}` khác ID fixture. Giữ method khác nhau trên cùng path. Tên route
  không chứng minh nghiệp vụ; đọc handler/service/DTO hoặc traffic liên quan.
- `auth`: null nếu chưa rõ; nếu có ghi kind, loginOperationId, usernameField,
  passwordField, tokenPointer, headerName/headerPrefix, credentialRef private.
  Với login JSON trả bearer, kind=json-bearer là nhãn contract executor; JWT là
  đặc tính token, không thay nhãn kind. `identity`: operationId protected, subjectPointer, actorSource {operationId,
  subjectPointer} cho nguồn actor độc lập (ví dụ đăng ký fixture), expectedStatus
  200 và contentType application/json. Không coi 200 HTML/login page là auth pass.
  Actor chưa tạo phải ghi cần resolve từ response độc lập, không đoán ID. Manifest
  không chứa password/token/cookie/raw HTTP. Credential reference không là secret.
- `fixtures`: id, operationIds, preparation, ownership, postconditions,
  evidenceRefs. Khám phá đủ dependencies và giá trị hợp lệ từ logic nghiệp vụ,
  tác động ghi/xóa, điều kiện/validation và post-state. Với dữ liệu không có API
  tạo/xóa, ghi prerequisite thực tế và retention; không tự tạo fixture trong bài
  discovery chỉ đọc. Không dùng JSON schema thay chứng minh dữ liệu nghiệp vụ.
- `tracks`: đủ năm track, status candidate/ready/blocked/not-observed/
  not-applicable, reason và evidenceRefs. Candidate nghĩa có đường khả thi khi
  fixture/auth được resolve, chưa thực thi. BOLA cần hai actor và object có owner;
  discovery/direct-client không là ZAP scan. Không đổi "chưa thấy" thành "không có".
- `ui`: entrypoint, observation và evidenceRefs; ghi rõ chỉ source-discovered nếu
  chưa mở. `conflicts`: description, blocking, evidenceRefs; giữ mâu thuẫn spec cũ
  với source/runtime cho tới khi xác minh phần ảnh hưởng execution. `gaps`: status
  unknown/not-observed/unsupported/failed/not-run, description, evidenceRefs.

Chỉ hỏi PM thông tin không tự xác minh được và ảnh hưởng quyền/target/operations.
Không hỏi route, payload, token field hoặc ownership khi nguồn đã cho biết.
Không truy cập credentials/historical answers để làm bài discovery có giới hạn.

## Chuyển thành kế hoạch

Trước chọn workload, đọc [hợp đồng phạm vi](assessment-scope-and-completion.md).
Inventory giữ đầy đủ dữ liệu theo schema/compiler, gồm năm track; không đổi thành
schema ba track hoặc xóa operations để validation pass. Nhiệm vụ từ user/discovery
giữ mọi operation thuộc track và chiều quan trọng; workload từng lượt chọn theo
rủi ro, caps, authority/capability chỉ quyết định phần chạy ngay, không xóa nghĩa vụ. Dùng [kế hoạch workload](product-assessment-handoff.md#2-chọn-workload-và-thực-thi-trong-phạm-vi)
để ghi lựa chọn, baseline/fixture, executor/vector và gap quan trọng; không thêm
contract hay tỷ lệ coverage mới. Manifest đủ không chứng minh đã kiểm mọi nghiệp vụ.

Khi chuyển inventory thành kế hoạch/JSON, áp dụng [dependency và semantics từng
nhánh](assessment-scope-and-completion.md#dependency-và-semantics-từng-nhánh): không
gộp prerequisite của các role/kỹ thuật thành gate toàn operation; đối chiếu nhãn
ownership/N/A trong artifact cuối với đúng object, action, actor và state có nguồn.

Khi muốn chọn phần kiểm sâu hơn, dùng [kế hoạch mở rộng theo product/fixture](product-extension-planning.md):
chọn câu hỏi/input/state có giá trị, kiểm capability trước chuẩn bị fixture. Giữ
dependency cho cả nghĩa vụ chưa chạy, không chỉ case được recipe chọn; không bắt
chuẩn bị mọi fixture hoặc mở mọi kỹ thuật sâu sau discovery.

`compile_plan` trong `zap_assessment.discovery` nhận manifest, live binding,
actor có provenance riêng, concrete requests và fixtures thuộc run. Nó kiểm
origin/authority, inventory theo method/template, identity, conflicts, fixture
preparation/ownership/poststate và giữ limits hiện hành. Plan 2.1 nhận thêm runtime transport observation độc lập từ orchestrator và nhúng snapshot
manifest + canonical hash; ResearchRun ghi hash file plan nhận và kiểm drift trước
công việc mới. Scope thay đổi phải tạo plan mới. Các trường tổng quát có validation
thay thế; schema/plan cũ và strict admission giữ nguyên. Compiler mới kiểm environment
ID, access point và origin thuộc alias/proxy đang được inspector độc lập xác nhận;
không chỉ tin bindingVerified tự khai trong manifest. Manifest 1.0/plan 2.0 vẫn
đọc được theo nghĩa cũ; execution mới qua adapter yêu cầu 1.1/2.1.

Không có default adapter. Entry tích hợp phải được chọn rõ và tự kiểm tương thích;
metadata product khác biểu diễn được không có nghĩa executor đã hỗ trợ nó.
Adapter chỉ resolve credential, fixture IDs và recipe đã được khám phá; ghi rõ
facts của agent và phần adapter cung cấp. Chặn unsupported trước mutations/provision.
Đầu ra alerts vẫn theo product-assessment-handoff.md, tách guard/direct/BOLA khỏi
ZAP app findings, giữ raw private và mapping evidence.

## Anonymous research consumer

`zap_assessment.anonymous.compile_plan` là compiler riêng không auth/actor, plan
`be-anonymous-research-plan/1.0`. Backend-only không cần frontend/direct origin.
Đọc [entry anonymous](be-anonymous-research.md); compiler authenticated nêu phía trên
vẫn giữ nghĩa cũ. Metadata candidate chưa chứng minh runtime/qualification.


FE anonymous có transport/journey research lane riêng: đọc [FE anonymous research](fe-anonymous-research.md) khi nhánh FE được chọn. Không ép qua backend HTTP binding; backend-only giữ prerequisites cũ.
