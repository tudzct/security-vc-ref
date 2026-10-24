# Product assessment → alerts, evidence và tester review

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Với input product/backend mới, dùng [common multi-product workflow](multi-product-backend.md) trước. Source-only không cần environment/FE giả; source/control proof không là runtime qualification. Các hướng dẫn finalsource/CLI cũ bên dưới chỉ giữ compatibility trong scope đã nêu.

Đọc khi gọi skill kèm vị trí product, trừ khi người dùng giới hạn tác vụ cụ thể.
Mục tiêu là xử lý nhiệm vụ theo user/discovery, chạy từng lượt hữu hạn, đánh giá
alerts và giữ mọi phần còn mở theo [hợp đồng phạm vi](assessment-scope-and-completion.md). Health check là preflight; không phải đầu ra hoàn tất assessment.
Assessment bao gồm [khắc phục lỗi cục bộ](local-remediation-and-continuation.md)
trong công cụ/quy trình cần thiết để tiếp tục cùng nhiệm vụ. Giữ contract/gates;
không thay yêu cầu bảo đảm hoặc viết engine mới để làm một mode được admit.
Khi người dùng chỉ rõ authenticated DAST qua ZAP, ưu tiên
workflow theo mục tiêu (tài liệu lịch sử không đi kèm). Giữ đích scan trong scope;
bộ bàn giao blocked là báo cáo chưa đạt đích, không là hoàn tất đích DAST.
Yêu cầu chỉ sửa skill vẫn chỉ sửa workflow, không tự scan/sửa implementation.
Trong assessment, bản sửa scanner/adapter cục bộ cần thiết thuộc vòng khắc phục;
thay kiến trúc/contract hoặc sửa product là phạm vi riêng. Không lấy giới hạn
operations để từ chối phần implementation đã được giao rõ trong cùng phiên.

## Phạm vi bàn giao và note JWT/session

Với yêu cầu “scan product bằng ZAP cho ra những alert nào”, bàn giao alerts thực tế,
severity/confidence, evidence, coverage và giới hạn của lần quét. Sửa lỗi công cụ
cục bộ để tiếp tục theo reference trên; không tự sửa lỗ hổng/nghiệp vụ của product.
Không cần một product khác ngoài `/finalsource` hay một
build đã sửa lỗi để báo kết quả scan hiện tại. Retest trên build đã sửa là công
việc tiếp theo khi người dùng yêu cầu và có build tương ứng. Các yêu cầu qualification
toàn track, repeatability/interruption và regression trong kế hoạch nghiên cứu
không tự trở thành prerequisite cho việc bàn giao alerts; giữ nguyên disposition
và evidence lịch sử, không đổi phần chưa kiểm thành pass.

Áp dụng note JWT/session theo từng track:

- `fe-anonymous`, `be-anonymous`: không yêu cầu kiểm tra hết hạn JWT cho scan
  anonymous. Nếu chuyển sang nhánh có đăng nhập, áp dụng note cho nhánh đó.
- `fe-authenticated`, `be-authenticated`: ghi trạng thái kiểm tra hết hạn của
  phiên đăng nhập product; nếu dùng cookie/session khác JWT thì ghi đúng cơ chế.
- `bola-ownership`: note áp dụng cho phiên từng actor có đăng nhập; phân biệt mất
  phiên với kết quả kiểm tra quyền sở hữu. Kết quả BOLA không tự là native ZAP alert.

JWT có thể được giải thích cho PM là “vé đăng nhập có thời hạn, được gửi kèm yêu
cầu để hệ thống nhận ra người dùng”. Khi chưa kiểm tra hết hạn, thêm note dễ hiểu:

> Lần quét này đã kiểm tra trạng thái đăng nhập trong khoảng thời gian được ghi
> trong evidence. Chưa kiểm tra điều gì xảy ra khi vé đăng nhập (JWT/phiên) hết
> hạn. Đề nghị kiểm tra vé cũ bị từ chối, cách đăng nhập lại/làm mới phiên nếu có,
> và công cụ có phát hiện mất đăng nhập hay không.

Chỉ dùng câu xác nhận đăng nhập khi có evidence đúng actor và protected traffic;
nếu chưa đủ thì nêu rõ authenticated scan chưa được chứng minh. Note hết hạn là
nhắc người dùng kiểm tra tiếp, không bắt chờ token hết hạn, đổi TTL hay chạy thêm
thử nghiệm khi chưa được yêu cầu. Nó không thay việc xác minh actor và theo dõi
auth trong scan: mất auth thì dừng nhánh phụ thuộc, ghi phần coverage bị gián đoạn;
không tính traffic anonymous/401 thành authenticated coverage. JWT client→MCP là
cơ chế khác, không thay bằng chứng phiên ZAP→product. Không đưa token vào note.

Đọc [discovery dùng chung](product-discovery.md) trước chọn executor. Lưu source candidate hoặc manifest có provenance theo mức binding đã biết; các runbook product chỉ dùng sau discovery, không là nguồn đáp án mặc định.

## 1. Giải vị trí product và xác định run

- Với đường dẫn: xác nhận tồn tại, đúng loại, phân biệt checkout product với checkout
  scanner; xác nhận AGENTS, HEAD và dirty state của product; đọc deployment,
  routes/OpenAPI và UI liên quan để tìm deployment test hiện tại. Không tự chạy
  product, chọn production, rebuild hoặc đổi Compose topology chỉ vì có source.
- Với URL: xác nhận origin/base path và môi trường trong scope; không yêu cầu
  source nếu có thể kiểm black-box. Với định danh môi trường/container: xác minh
  ownership bằng labels, image/network/binding hiện tại; không tái dùng IP lịch sử.
- Ghi nguyên yêu cầu người dùng, cách hiểu target/environment, phạm vi đã được
  phép, source/image pins và thời điểm vào run mới. Receipt ghi lại authority có
  thật, không tự cấp quyền hoặc thay reviewer approval. Nếu có nhiều deployment
  chưa phân biệt được, hỏi đúng binding cần chọn trước khi gửi traffic.
- Preflight theo nhánh: xác minh product/source identity và deployment config;
  target thực tế, môi trường, origin/base path và source/deployment binding; khi
  executor hoặc deployment cần Docker thì kiểm context/daemon, ownership bằng
  labels, health và image; sau đó kiểm scanner/executor, profile/capability, scope,
  tài nguyên và auth/fixture của track sắp chạy. Source discovery được tiếp tục khi
  chưa có deployment. Docker không chặn nhánh độc lập không dùng Docker; thiếu auth
  không chặn anonymous. Không đòi mọi fixture/profile của năm track từ đầu.
- Nếu input sai hoặc target/binding mâu thuẫn, không đoán hoặc gửi traffic tới
  target chưa xác định. Báo ngắn đã kiểm gì, sai/chưa rõ gì, cần user kiểm tra hoặc
  cung cấp đúng gì; chỉ hỏi điều không tự xác minh được và tiếp tục phần độc lập an
  toàn. Lỗi Docker/scanner cục bộ có đường [khắc phục](local-remediation-and-continuation.md)
  theo scope, không mặc định đẩy cho user; không restart/rebuild/đổi môi trường chỉ
  để preflight đạt.
- Dùng authorization còn hiệu lực của phiên cho đúng target và operations. Lời
  gọi kèm vị trí product là yêu cầu assessment, không chỉ đọc status; không hỏi lại
  quyền đã rõ. Vị trí đơn thuần không cấp quyền tùy ý active payload, tạo/xóa fixture,
  business write, restart/reset target hoặc mở rộng sang host khác. Khi mode cần
  quyền chưa có, gom các câu hỏi thiếu thực sự và tiếp tục phần độc lập được phép.
- Xác định **product sign** bằng product identity ổn định (ví dụ repo/service ID
  và cấu hình ứng dụng có provenance) cùng môi trường/binding kiểm thử đã xác minh
  từ manifest/nguồn hiện có. Không dùng riêng tên folder,
  container hoặc URL bề ngoài; không chứa credential/secret. Source commit,
  build/image/version và thời điểm là provenance của run, không tự tạo product
  sign mới. Nếu chỉ có source chưa xác định được môi trường, tiếp tục discovery
  với trạng thái chưa có sign hoàn chỉnh; chưa gán nhầm folder của deployment cũ.
- Trước khi tạo folder gốc, tìm trong RUN/manifest và các folder bàn giao đã biết
  (gồm `test-artifacts/` của workspace) để đối chiếu sign và vị trí. Nếu sign mới
  đã xác minh, mặc định tạo `test-artifacts/<product>-<environment>-assessment/`
  bằng nhãn dễ đọc, kiểm tra không đụng folder của sign khác; tên folder là vị trí,
  không là proof identity. Tôn trọng vị trí user đã chọn. Cùng sign thì dùng lại
  **đúng folder gốc** qua mọi
  chat/lượt; báo đường dẫn đang dùng và rằng các lượt sau tiếp tục ở đó. Chỉ đổi
  vị trí folder gốc của sign đã có khi user yêu cầu. Folder cũ không truy cập được
  thì báo và hỏi cách xử lý, không âm thầm tạo bản thay. Sign khác hoặc chưa chứng
  minh cùng product/môi trường thì không trộn kết quả; nêu khác biệt và làm rõ.
- Trong folder gốc hoặc nơi output đã chọn theo contract runner, mỗi run/attempt
  vẫn có thư mục mới, không ghi đè evidence cũ. `ALERTS.json` và `RUN.json` ở
  folder gốc là bản tổng hợp cập nhật theo evidence được chọn; raw/sealed bundles
  có thể nằm ngoài folder gốc và giữ nguyên path/hash/reference. Không di chuyển
  artifact cũ chỉ để đạt cấu trúc đẹp; ghi phụ thuộc bên ngoài trong RUN.

## Quy trình nhiều giai đoạn và chat

1. **A — Xác minh:** preflight đầu vào, tìm/thiết lập folder gốc theo product sign,
   discovery và phạm vi/authority có nguồn. Chưa rõ target/binding thì dừng traffic
   phụ thuộc, không dừng source discovery độc lập.
2. **B — Chia giai đoạn:** lập danh sách trách nhiệm theo track/dependency và các
   lượt hữu hạn. Mặc định một track hoặc subset rõ ràng mỗi giai đoạn; chỉ chọn
   track từ yêu cầu/discovery/quyền, không mặc định cả năm hoặc tự buộc BOLA. Các
   track dùng chung scanner chạy tuần tự trừ khi có proof cô lập phù hợp. Nói rõ
   thứ tự và điểm bàn giao từ đầu; đây là kế hoạch lượt, không giảm scope đã giao.
3. **C — Thực hiện:** chạy giai đoạn được giao, khắc phục lỗi cục bộ còn xử lý
   được theo contract, xác nhận terminal/readback/evidence, cập nhật RUN/ALERTS
   tổng hợp và giữ raw bundle. Giai đoạn đã xong có thể bàn giao dù assessment
   tổng thể còn partial; không dùng đổi chat để né lỗi hoặc bỏ nghĩa vụ.
4. **D — Điều hướng:** khi còn giai đoạn tiếp theo và điểm dừng an toàn, trả kết
   quả ngắn cùng prompt copy bên dưới. Tiếp tục chat hiện tại khi cùng track/run
   hoặc cùng vấn đề chẩn đoán; đề nghị chat mới có context sạch khi chuyển track
   hoặc sau troubleshooting dài đã lưu đủ trạng thái. Không đặt ngưỡng token/lượt,
   suy số context còn lại hay hứa chat mới loại bỏ hallucination. Không tự tạo chat,
   gửi prompt sang chat khác hoặc spawn subagent khi user chưa yêu cầu.
5. **E — Tổng hợp:** đọc lại artifact của mọi giai đoạn được giao, chọn nguồn theo
   build/subset/evidence, triage/dedup và đối chiếu nghĩa vụ. Không gọi nhiều run
   là một lần scan hoặc trộn build thành một verdict hiện tại.

### Điểm bàn giao và tiếp tục

Trước khi đề nghị chat mới, ghi trong `RUN.json` tổng hợp và journal/reference đã
có: product sign và folder gốc; target/environment/build; scope đã giao và nguồn
authorization thực; track/giai đoạn, run/attempt được chọn; thao tác đã làm,
coverage có proof và phần thiếu; producer/operation terminal hoặc unknown; fixture
và resource còn giữ, ownership cùng cleanup/retention; evidence refs và bước kế
tiếp. Không bắt `HANDOFF.md`, `MEMORY.md` hay state database. Bản ghi authority
của agent không tự cấp quyền mới; chat mới dùng lại quyền rõ và còn hiệu lực, nhưng
không lấy một câu tóm tắt do agent viết làm nguồn quyền duy nhất.

Chỉ **chủ động** đề nghị đổi chat tại điểm dừng đã xác minh theo executor: không
bỏ scan đang chạy thiếu người theo dõi, không replay start/mutation vì đổi chat.
Nếu ngắt ngoài ý muốn, chat mới đọc RUN/journal/evidence trước, kiểm lại authority,
binding, identity và resource sống trước hành động phụ thuộc. Checkpoint không tự
chứng minh có resume; login mới không là cùng session. Unknown outcome phải
reconcile theo [contract recovery](retention-stop-and-recovery.md#recovery-khi-outcome-chưa-rõ),
không retry mù.

### Prompt copy cho bước tiếp theo

Khi assessment còn nghĩa vụ và bước kế tiếp đã rõ, đưa **một** prompt ngắn trong
code block sau response. Template dưới dùng placeholder; khi vận hành điền đường
dẫn và trạng thái đã xác minh, ghi "chưa xác minh" nếu thật sự chưa biết, không
bịa ID/path hoặc đưa secret. Chọn `chat hiện tại` hay `chat mới` cùng lý do ngắn:

```text
Dán vào [chat hiện tại/chat mới với context sạch] vì [lý do ngắn].
Dùng skill .codex/skills/run-zap-scan/SKILL.md.
Product: [đường dẫn/URL thực]. Folder kết quả gốc: [đường dẫn thực].
Đọc [folder gốc]/RUN.json và [journal/manifest/evidence refs cần thiết].
Giai đoạn tiếp: [track/subset và mục tiêu cụ thể]. Giữ scope/quyền đã ghi với nguồn còn hiệu lực và folder trên.
Trước thao tác phụ thuộc, xác minh trạng thái sống của target/binding, scanner/operation, identity và resource liên quan; reconcile outcome chưa rõ. Không replay start/mutation hoặc ghi đè evidence cũ.
```

Không đưa prompt chạy tiếp nếu toàn nhiệm vụ đã hoàn tất, hoặc bước thực sự cần
user sửa đầu vào/trả lời câu hỏi; lúc đó hỏi đúng thông tin thiếu.

## 2. Chọn workload và thực thi trong phạm vi

Trước chọn workload, đọc [hợp đồng phạm vi và hoàn tất](assessment-scope-and-completion.md).
Tách inventory có provenance, phạm vi nhiệm vụ, workload từng lượt và kết quả nhiệm
vụ. Giữ nguyên inventory/schema/compiler và frozen plans. Với assessment cả track,
mọi operation và chiều input/role/state/ownership quan trọng đều cần kế hoạch,
evidence hoặc gap riêng. Recipe không là workload cuối; reconcile toàn danh sách,
thay mọi disposition mẫu bằng quyết định cụ thể trước execution.

Trong tài liệu sẵn có, ghi trách nhiệm → kỹ thuật/độ sâu có căn cứ → baseline/fixture
và DAG → executor/vector/admission/authority → lượt chạy → evidence/gap/bước tháo gỡ.
Không cần mọi endpoint × mọi rule/vector; đại diện phải có lý do tương đương và phần
không đại diện. Một request chạm route hoặc list rỗng không đủ khép đánh giá route.

Crawl/import/passive/active chọn theo input/role/state/rủi ro và quyền/capability.
Setup/login/identity monitoring/direct BOLA không thay active DAST. Nếu mục tiêu
active chưa được admit, giữ active gap; passive không khép nó. Ba track được giao
phải giữ cả public auth/business, protected business theo role và object ownership
lõi/collection isolation có căn cứ. BOLA riêng, không thay ZAP authenticated hoặc
là prerequisite cho yêu cầu ZAP thông thường. Tôn trọng nhiệm vụ hẹp user đã giao.

Đọc runtime (tài liệu lịch sử không đi kèm), evidence (tài liệu lịch sử không đi kèm), tool schema và runbook
đúng executor. Ghi applicability, implementation, prerequisite, authority và
bằng chứng cho phần chọn; root tools không chứng minh adapter hỗ trợ, giới hạn
adapter không là giới hạn toàn ZAP. Với common BE-auth dùng GET/query đã admit;
body cần đường có proof riêng như [research finalsource](be-authenticated-research.md)
đúng product/profile. Không fallback finalsource cho product khác. Không đổi
settings, bật experimental, viết wrapper hoặc gọi thẳng engine để né rejection.
Nếu không có entry nhận subset nhỏ, chẩn đoán và đánh giá bổ sung hẹp theo
[khắc phục cục bộ](local-remediation-and-continuation.md); chỉ thực thi sau khi
implementation/proof/admission đủ. Tool dependency chưa giải được vẫn giữ rõ;
Markdown không tạo ra entry hoặc runtime proof.

Product `finalsource`: chọn product run (tài liệu lịch sử không đi kèm) cho legacy
public/borrowed scope, research theo track khi phù hợp. P0 pilot (tài liệu lịch sử không đi kèm)
là nhánh lịch sử/strict riêng; không lấy nó làm prerequisite mọi research scan.
Tái dùng fixture/credential references còn hợp lệ; preparation chỉ thực hiện
trong quyền đã có. Không suy quyền DB/fixture của track khác sang nhánh đang chạy.

Thực thi các nhánh đã chọn và được yêu cầu có đủ điều kiện; giữ failures, tiếp tục
nhánh độc lập. Dependency/gate failure chặn đúng phần phụ thuộc. Dừng/recover theo
operation và ownership; lost ACK không cho phép start/POST lần hai mù quáng. Không
tạo automation hay mở campaign repo không liên quan để tăng số pass.

Sau execution: đợi terminal theo contract, dừng đúng producers, passive settle,
đọc findings/scoped report, full chunk/hash readback và verify bằng helper hiện có.
Chỉ cleanup resource thuộc run. Ghi phần chưa chạy với nguyên nhân cụ thể: chưa
lập workload/chờ lượt trong caps (vẫn là nghĩa vụ); thiếu fixture/identity; thiếu
quyền cụ thể; tool unsupported/proof missing; lỗi chạy/checker; chưa xác minh; hoặc
không áp dụng có nguồn cho đúng chiều. Đây là diễn giải trong
trường/tài liệu sẵn có, không thêm enum. Không dùng “prerequisites/authority/recipe
required” như chẩn đoán. Nêu nguồn, bên cần xử lý và bước khép gap quan trọng.
Còn nghĩa vụ trong phạm vi chưa đủ evidence, kể cả blocker đã ghi rõ, thì nhiệm vụ
partial/blocked. Giữ phần còn mở và tiếp tục nhánh độc lập đủ điều kiện; không coi
danh sách alerts rỗng là pass hoặc im lặng trước progress là đồng ý giảm phạm vi.

### Triage alert theo bằng chứng

Khi câu hỏi riêng về expiry/relogin/mất phiên hoặc ownership sâu được chọn, tra
auth lifecycle và BOLA sâu (tài liệu lịch sử không đi kèm). Không chạy phần đó
để khép mọi unknown hoặc chờ expiry trước handoff thường; giữ dependency đúng claim.

Alert đơn giản dùng quy trình dưới đây. Khi context phức tạp, chỉ đọc nhóm phù hợp
trong [playbook triage](alert-triage.md): error/debug, header/version, auth/session,
injection, guard/control hoặc direct BOLA/business. Không load/chạy toàn playbook
cho mọi alert; đây là cùng nguồn hướng dẫn chi tiết, không là quy trình cạnh tranh.

Đánh giá từng nhóm alert; có thể gộp occurrences cùng nguyên nhân/bằng chứng,
nhưng không bỏ occurrence khác endpoint/actor/response có thể đổi kết luận:

1. Đọc native rule, severity/confidence, endpoint/parameter, request/response và
   đoạn match tạo phát hiện. Nếu raw thiếu hoặc không được quyền đọc, ghi đúng
   phần thiếu cùng access/reference cần thiết, không bịa nội dung.
2. Xác định response đến từ app, docs hay guard. Mô tả nội dung thực sự quan sát
   được; tách detection khỏi exploit và business impact chưa có proof.
3. Ưu tiên nhóm có ảnh hưởng tiềm năng cao, bằng chứng mâu thuẫn hoặc dễ nhầm
   nguồn. Xem occurrence khác khi có thể thay đổi kết luận; không replay mọi occurrence.
4. Trong lần assessment có quyền và executor hỗ trợ, xác minh tối thiểu đúng scope
   nếu tạo thêm thông tin. Nếu thiếu, ghi lý do/bước tái hiện, không mặc định xin
   thêm quyền để mọi nhóm hết pending. Dừng nhóm khi hết budget, không thêm thông
   tin hoặc cần capability/quyền khác; không loop tới khi chứng minh exploit.
5. Giữ classification ZAP. Ghi assessment riêng trong mô tả/trường hiện có hoặc
   technical dẫn xuất: quan sát đã xác nhận; ảnh hưởng chưa xác nhận; có bằng chứng
   nghi false positive; hoặc chưa thể kết luận, kèm căn cứ sát từng nhóm. Không
   thêm enum/schema, sửa raw severity/confidence hay tự cấp reviewer sign-off.

HTTP 200 không đủ kết luận false positive. Ví dụ Error Disclosure khớp schema docs
ở 200: giữ native alert, giải thích match/docs origin và điều chưa chứng minh;
không gọi runtime exploit hoặc loại alert chỉ từ status. Medium của ZAP không tự
là lỗi Medium đã xác nhận của product. Informational nhận diện auth/session có
thể đánh giá ngắn đúng ý nghĩa, không đòi exploit proof. Không dùng một câu “cần
tester review” chung thay việc đọc evidence đã có. Với 0 alerts, báo chất lượng
execution/traffic và scope; không kết luận an toàn hoặc tăng scan vô hạn để tìm lỗi.

## 3. Bộ bàn giao bắt buộc

Một hoặc nhiều track của **cùng product sign** dùng lại một folder gốc ổn định,
ngoài sealed/raw bundles riêng của từng run/attempt:

```text
<folder-gốc-product-sign>/
  ALERTS.json
  RUN.json
  evidence/          (có thể chia theo track khi cần)
```

`ALERTS.json` là danh sách tổng hợp duy nhất để review. `RUN.json` tổng hợp ngữ
cảnh, thao tác và coverage/gaps; `evidence/` chứa bằng chứng gốc có thể bàn giao và
bằng chứng kiểm tra bổ sung, hoặc reference tới raw private phải giữ bên ngoài.
Không bắt tạo `TESTER_REPORT_VI.md`, `TECHNICAL_REVIEW.md`, `ALERTS.json` riêng mỗi
track, hoặc coverage/index/report riêng nếu thông tin đã có trong RUN hay artifact
hiện có. Không cần báo cáo văn xuôi riêng.

Giữ nguyên artifact runner đã sinh, hash và kết quả lịch sử; chúng là nguồn chứng
cứ, không là yêu cầu tạo thêm bản sao danh sách alerts để bàn giao. Không sửa hoặc
di chuyển bundle gây hỏng reference. JSON tổng hợp phải parse được và được đọc lại
để đối chiếu nội dung, không chỉ kiểm đủ tên file. Đủ file không là hoàn tất nhiệm vụ.

### Tái dùng dữ liệu hiện có, không đổi contract executor

Đọc schema/runner đúng version khi dùng. Các nguồn hiện có trong
`zap-product-assessment/` cung cấp dữ liệu theo từng lane, không cùng một schema:

- `src/zap_assessment/discovery_handoff.py` và `product_handoff.py` dùng dạng
  `pm-alerts/1.0`: `findingId`, `source`, `nativeRuleId`, `name`, `description`,
  `severity`, `confidence`, `instances`, `instanceCount`, `evidenceRefs`,
  `summary`, `scope` và các trạng thái nguồn. Tái dùng chúng và provenance có
  thật; không coi tên version này là schema mới cho mọi track hoặc cho RUN.
- `anonymous_runner.py` lưu `RUN.json`, `COVERAGE.json`, `OPERATIONS.json`, native
  alerts/messages/reports, HTTP và journal. Seed coverage khác active operation;
  `techniqueExercised` và delivered records chỉ hỗ trợ đúng rule/vector đã kiểm.
- `fe_anonymous_runner.py`, `fe_authenticated_runner.py` lưu RUN, OPERATIONS,
  CHECKS/GROUPS, broker/native messages, report readback và evidence index theo
  lane. `fe-authenticated-evidence-v1.schema.json` mô tả index với
  `schemaVersion`, `runId`, `planHash`, `result`, `artifacts`, không phải bản tổng
  hợp review. Identity, UI action và native delivery cần đọc đúng evidence riêng.
- BOLA/direct dùng PLAN, OBSERVATIONS hoặc case/HTTP records, CHECKS/COVERAGE và
  RUN theo runner đã chọn; giữ expected policy, actor/owner và post-state riêng.
  Schema `track-result.schema.json` của legacy có enum và expected/observed riêng;
  không ép research/FE/direct về enum legacy hoặc ngược lại.

Một số lệnh `handoff` hiện tự sinh folder track, alerts lặp và tài liệu kỹ thuật.
Để nguyên output đó làm nguồn, tái dùng phần phù hợp trong folder gốc ổn định;
không yêu cầu sửa runner hay gọi thêm exporter để có cấu trúc tối thiểu này.
`RUN.json` bàn giao là **bản tổng hợp phục vụ review**, không sửa RUN của executor,
không là input/contract mới, không buộc có version/enum mới hoặc mọi field của mọi
lane. Tái dùng trường/artifact và reference sẵn có, bổ sung diễn giải ở bản dẫn xuất
khi nguồn thiếu chỗ. Không xây exporter, validator hoặc reporting engine mới.

### Danh sách alerts và findings

Mỗi alert trong `ALERTS.json` có đủ thông tin để hiểu và tìm bằng chứng:

- ID duy nhất trong bản tổng hợp (giữ ổn định khi tiếp tục cùng lineage), nguồn và
  track; native rule/alert ID khi có, tên và mô tả ngắn. Nếu thêm prefix tránh trùng,
  giữ ID nguồn. Phân biệt native ZAP, direct-client/BOLA và nhận định của agent.
- Severity/confidence nguyên bản; nhận định riêng không thay native classification.
  Nguồn không có severity/confidence thì ghi thiếu, không tự áp mức của ZAP.
- Method, route, parameter và actor/role liên quan khi có; instances, số lượng,
  membership và cách nhóm đủ rõ. Không dùng số occurrences làm số lỗi độc lập.
- Bằng chứng quan sát được và `evidenceRefs` tới đúng report/request/response,
  pointer hoặc message/case/alert ID có thật; giữ run/target/time của nguồn. Phân
  biệt app/docs/guard response. Guard hoặc chưa gắn được nguồn phải được giữ với
  lý do riêng, không tính là app coverage hay âm thầm mất khỏi kết quả đối chiếu.
- Nhận định riêng: đã xác nhận điều gì, điều gì còn chưa xác nhận và căn cứ. Detection
  không tự chứng minh exploit hoặc business impact. Có thể dùng `agentAssessment`,
  `testerAssessment` hoặc trường triage sẵn có, không bắt enum/format mới.

Chỉ thêm impact, hướng sửa, điều kiện/bước tái hiện hoặc retest khi có cơ sở hoặc
cần để hiểu/kiểm tra alert; không buộc viết báo cáo nhỏ cho mọi nhóm. Phân biệt
solution do rule đề xuất với cách sửa đã được xác minh trên product. Dùng `null`,
mảng rỗng phù hợp và giải thích thông tin thiếu/chưa xác minh; không bịa cho đủ
field, không dùng boilerplate pending thay việc đọc evidence sẵn có. Giữ alert
chưa tái hiện được cùng native classification và hạn chế; không tự loại hoặc cấp
reviewer disposition/approval. Summary nêu số nhóm theo severity/nguồn và số
instances riêng, khớp danh sách sau grouping và chỉ rõ tập run/subset được đếm.
Tách số quan sát mới khỏi findings lịch sử/unresolved nếu có trong cùng danh sách.

### RUN: ngữ cảnh, thao tác và coverage/gaps

Giữ tối thiểu ba nhóm nội dung dưới đây; có thể dẫn tới artifact hiện có thay vì
chép lại dữ liệu lớn. Đây là nội dung review, không quy định bộ key hay status mới.

1. **Ngữ cảnh:** target/môi trường; thời điểm lượt gọi và thời điểm execution/readback/
   đóng gói nếu khác; nguyên phạm vi user giao, track và inventory có provenance;
   product sign/folder gốc và run/build/source/image liên quan. Chỉ rõ run/bundle
   nào được chọn cho subset nào,
   lý do theo evidence/pins và nguồn nào là primary, supplement, lịch sử hoặc offline
   replay. Không chọn chỉ vì folder mới nhất. Ghi authority reference, mode/config
   và điều kiện tái lập liên quan bằng reference không chứa secret. Build mới của cùng
   product sign giữ cùng folder nhưng verdict hiện tại chỉ lấy từ subset/build có
   proof tương ứng; finding build cũ chưa retest giữ lịch sử/unresolved, không xóa.
2. **Thao tác:** từng việc thực sự đã làm, phạm vi method/route/input, actor/role khi
   có, kết quả thực tế và evidence reference. Phân biệt discovery/import; gửi
   request/seed; crawl; passive analysis; active anonymous; active authenticated;
   kiểm tra evidence alert; BOLA/direct-client nếu được giao. Tách setup/login/
   identity/oracle khỏi traffic kiểm thử. Ý định/ACK/start không là terminal hoặc
   delivery; giữ stop/passive settle/readback/verification/cleanup theo evidence
   thực có. Đọc report cũ là readback, không ghi thành scan vừa thực thi.
3. **Coverage/gaps:** giữ toàn inventory trong phạm vi, cả phần chưa kiểm. Với từng
   method + route + role/nhánh quan trọng, ghi kỹ thuật đã áp dụng, input/vector,
   rule khi có, độ sâu thực kiểm, kết quả và reference. Route tìm thấy, route gửi
   request và route active scan là các mức khác nhau. Query đã kiểm không thành
   body/path/header đã kiểm; rule enabled không là delivered/exercised. DELETE seed
   không là active DELETE fuzz; 401/mất phiên không là authenticated coverage.
   Có thể nhóm object IDs theo route mẫu nhưng phải map về request/case thực, giữ
   khác biệt actor/state/input có thể đổi kết luận. Đại diện phải có căn cứ và
   phần không đại diện; không chỉ liệt kê route đã chạy.

Trong coverage/gaps tách **hạn chế** (đã kiểm nhưng độ phủ/khả năng kết luận còn
giới hạn, ảnh hưởng tới claim) và **chưa thực hiện** (chưa có kiểm thử thực tế,
lý do cụ thể, dependency/điều kiện cần để tiếp tục). Một route có thể có query đã
kiểm nhưng body chưa thực hiện; discovery-only không là đã kiểm kỹ thuật đó.
Không áp dụng cần nguồn và đúng chiều, không dùng để che phần khó chạy.

Giữ nguyên và riêng `executionStatus`, `evidenceStatus`, `securityVerdict`,
`cleanupStatus`, `gateDecision` theo mỗi run/track; giữ `taskCompletion` khi nguồn
có. Trạng thái nguồn không có thì ghi chưa có cùng lý do, không tự điền enum
“blocked” vào field không hỗ trợ. Diễn giải mức hoàn thành phạm vi user riêng,
không đổi raw status thành một “pass” chung. Verifier exit0 chỉ theo nghĩa của
verifier; không là security/release approval. BOLA owner positives và cross-owner
outcomes riêng; tổng matched không che policy uncertainty/inconclusive.

### Evidence và tài liệu kỹ thuật

Mỗi alert và claim quan trọng về thao tác/coverage phải truy được tới evidence có
thật, đúng run/subset. Dùng relative paths cho evidence trong folder; reference có
thể ở ALERTS/RUN hoặc index hiện có, không bắt thêm index mới. Giữ native JSON/HTML,
HTTP, manifests, journals và failed observations cần kiểm tra; bằng chứng kiểm tra
bổ sung phải nói đã xác nhận claim nào và chưa chứng minh gì.

Raw private giữ tại bundle gốc: trong RUN/reference hiện có ghi location, run,
file/pointer/hash có sẵn, quyền truy cập/cách người được phép lấy và claim phụ thuộc
bên ngoài. Không gọi folder tự chứa đầy đủ khi raw còn ở ngoài hoặc chưa đọc được.
Không chép credential/token/cookie hoặc private credential/config/history vào đầu
ra chia sẻ. Bản dẫn xuất giảm dữ liệu phải giữ reference tới gốc và ghi phần đã
thay; request mẫu dùng placeholders, response chỉ giữ phần cần hiểu finding.
Giữ controls secret/retention hiện có, không xây redaction mới hoặc tự tuyên bố
secret-safe từ regex, file name hay report generation. Không sửa evidence cũ để
che leak/làm verifier pass; không tự publish/upload folder.

### Mẫu handoff ngắn và claim mapping

Ghi claim mapping ngay trong RUN hoặc reference có sẵn, không cần báo cáo riêng:
claim → run/build/time/subset → evidence file + pointer/message/alert/case ID →
điều quan sát được và giới hạn. Primary hỗ trợ observation chính; supplement chỉ
hỗ trợ claim/subset riêng; offline replay kiểm bytes/checker với source version đã
nêu, không là traffic mới; lịch sử chỉ đối chiếu phạm vi tương thích. Giữ thời điểm
nguồn và thời điểm lượt tổng hợp riêng; không gọi nhiều runs là một fresh run.

Retry thành công thay attempt thất bại ở đúng subset có căn cứ; giữ failure trong
lịch sử với reference và lý do chọn, không sửa bundle cũ. Finding đã có nhưng chưa
tái hiện/ngoài subset retest vẫn giữ nguồn và ghi lịch sử/unresolved trong cùng
danh sách, tách khỏi số nhóm quan sát mới của lượt này. Targeted supplement không
biến historical pair thành full final-version qualification. Không replay mutation/
start từ transcript cũ. Lệnh tái lập chỉ lấy từ CLI/source/docs đúng version đã
xác minh; xem giới hạn công cụ (tài liệu lịch sử không đi kèm).

### Dedup giữ provenance

Mặc định giữ nhóm theo nguồn/track; nếu gộp chéo phải giữ membership từng nguồn
và giải thích cách đếm, không làm mất khác biệt native classification.
Trong bản dẫn xuất, đối chiếu occurrence bằng run/target, native alert/message ID
và request/response refs có sẵn; không chỉ tên rule hoặc URL. Cùng occurrence từ
report và API là hai nguồn hỗ trợ một instance, không hai bug. Nếu report thiếu
instance nhưng API+HTTP có, bổ sung mapping và nguồn, không tạo HTTP hoặc producer
ID giả. Không rõ hai records là một hay khác thì giữ ambiguity/cách đếm có giải
thích, không ép dedup. Không đổi native grouping/schema hoặc raw counts.

Retry/fresh pair không cộng lặp thành bug mới; giữ instances/provenance theo từng
run khi cần so sánh. Khác actor/endpoint/state có thể giữ instance và assessment
riêng nếu context thay đổi; gộp nhóm phải giữ membership và lý do. Đối chiếu lại
summary tổng hợp với membership nguồn sau normalization, không làm mất finding
historical/unresolved.

Hai walkthrough sau chỉ minh họa **evidence lịch sử đã lưu**, không là kết luận
vulnerability mới hay verification runtime hôm nay:

- **Finalsource anonymous F + closure:** chọn F làm primary native observations;
  E là historical repeat/comparison, hai login-policy runs là supplement cho
  lockout onset. Closure nối claim và sửa cách diễn giải; offline semantic replay
  không là fresh scan. Primary 5 native groups/33 occurrences, API+HTTP bổ sung
  phần report thiếu vẫn thuộc 33; occurrences lặp trong supplement không cộng
  thêm vào primary. Business finding giữ nguồn riêng. Full final-version
  qualification còn partial, không biến F+supplement thành full expanded pair.
  Căn cứ: closure (historical dev artifact, not bundled).
- **ByteMe retry:** SOURCE_SELECTION đã lưu (historical dev artifact, not bundled)
  chọn `byteme-auth-retry-fixed` vì completed native retry thay bootstrap thất bại
  trong cùng subset. Failed attempts giữ historical-only; không cộng alerts hoặc
  dùng failure cũ phủ định retry. Scope vẫn GET/query, không thành active body.
  Các status riêng, gồm gate block/requires-triage, vẫn theo source.

### Gói chuyển máy và kiểm khả năng đọc lại

Chỉ làm khi cần bàn giao sang máy/người khác. Dùng relative paths cho bản dẫn
xuất bên trong gói, giữ pointer về nguồn gốc. Trong RUN hoặc reference hiện có ghi
inventory external raw: file/bundle cần, run/alert liên quan, location gốc/hash có sẵn,
access restriction và cách người được phép lấy/map vị trí mới. Không inline secret.
Absolute path chỉ đọc được trên máy gốc không là proof tái hiện trên máy khác.
File chưa có hoặc không có quyền đọc ghi rõ missing/restricted; nêu claim và bước
tái hiện bị ảnh hưởng, không gọi gói self-contained hoặc reproducible đầy đủ.

Kiểm gói bằng mở ALERTS/RUN → theo các ref chính tới selected run/finding → đọc
request/response mẫu và expected/observed → xác nhận dependency/access đủ cho bước
tái hiện. Kiểm relative paths trong vị trí bàn giao và hash/pointer/alert ID đã
có; external raw chưa lấy được thì ghi chưa kiểm phần đó. Không cần phát traffic,
hai full runs hoặc binary attestation chỉ để tester đọc alert đã có.

Tự động portable export/redaction/dedup nếu chưa có công cụ đúng contract là code
dependency riêng. Không viết regex rồi tuyên bố secret-safe; raw report generation
không tự là exporter gói chia sẻ. Không tự publish/upload folder.

## 4. Điều kiện kết thúc và trả kết quả

Khi user cần retest hoặc đọc delta giữa phiên bản, tra [B5](retest-and-version-comparison.md):
claim nào tương thích, finding nào đã retest/chưa kiểm và current subset nào được
chọn. Khi nhiều attempts cần theo dõi dữ liệu/resource hoặc stop/recovery, tra
[B6](retention-stop-and-recovery.md): scanner cleanup khác fixture retention,
intent/ACK khác terminal, unknown outcome không replay. Ghi phần liên quan trong
RUN hoặc reference hiện có; không thêm gate hoặc campaign vào ordinary handoff.

Đủ bàn giao **cục bộ** khi phần đã chạy tới terminal/lỗi được ghi nhận, report đọc
đủ, alerts có assessment/evidence hoặc lý do chưa kết luận và giới hạn rõ. Verifier,
links/IDs/hash kiểm integrity; không quyết định hoàn tất nhiệm vụ. Không đợi mọi
lifecycle/qualification/fixed build không thuộc mục tiêu để trả alerts.

Đối chiếu toàn danh sách trách nhiệm theo [hợp đồng phạm vi](assessment-scope-and-completion.md#đối-chiếu-kết-thúc)
trước kết luận nhiệm vụ. Còn nghĩa vụ not-run/blocked/inconclusive thì nói nhiệm vụ
partial/blocked, giữ raw completed/complete/exit0 nguyên nghĩa. Blocker cụ thể không
là miễn trừ. Gate/caps yêu cầu dừng producer không tự cho phép kết thúc nhiệm vụ:
với lỗi cục bộ, chẩn đoán, sửa, kiểm chứng và tiếp tục theo
[vòng khắc phục](local-remediation-and-continuation.md). Giai đoạn đã hoàn thành
có thể bàn giao tại điểm dừng an toàn cùng bước tiếp theo; nhiệm vụ tổng thể chỉ
hoàn tất khi phạm vi đã xử lý đủ. Giai đoạn còn blocked chỉ dừng sau khi không còn
cách tiếp tục hợp lệ trong quyền/contract/tài nguyên hoặc hết budget hợp lệ; nêu
việc đã thử và điều kiện bên ngoài còn thiếu. Tiếp tục nhánh độc lập đủ điều kiện,
không dừng vì đủ file handoff. Không nâng caps hay mở broad scan vô hạn.
Không cần toàn product khi user chủ động giao hẹp. Loại trừ giảm nhiệm vụ gốc cần
quyết định rõ của user, không suy từ progress. Gate executor vẫn giữ nguyên.

### Response trong chat

Mẫu ngắn, tiếng Việt dễ hiểu; chỉ điền theo evidence thật của lượt gọi:

- **Kết quả lượt này:** mức hoàn thành giai đoạn và toàn assessment được giao;
  số nhóm alerts theo
  severity/nguồn, phân biệt số instances. Nêu rõ traffic mới, chỉ đọc evidence cũ
  hay tổng hợp nhiều runs; không trình bày số lịch sử như phát hiện mới.
- **Đã thực hiện:** từng thao tác, phạm vi/role và kết quả thực tế; các thao tác
  khác kỹ thuật không gộp thành một câu “đã scan”.
- **Route đã kiểm:** method + route + kỹ thuật và input/vector thực kiểm; nếu nhiều,
  tóm tắt theo nhóm, link danh sách đầy đủ trong `RUN.json`. Không có traffic thì
  nói chưa kiểm route; source discovery không thay kiểm thử.
- **Hạn chế:** đã kiểm phần nào, giới hạn gì và ảnh hưởng tới kết luận thế nào.
- **Chưa thực hiện:** phần nào, lý do cụ thể và điều kiện cần để tiếp tục. Không
  còn phần nào thì nói rõ trong phạm vi đã giao, không suy toàn product an toàn.
- **Folder gốc:** đường dẫn ổn định đang dùng; các lượt cùng product sign tiếp tục
  tại đây.
- **Tệp kết quả:** link `ALERTS.json`, `RUN.json` và folder `evidence/`.
- **Bước tiếp theo:** nếu assessment còn nghĩa vụ và đã ở điểm dừng an toàn, nêu
  giai đoạn tiếp và prompt copy theo [mẫu](#prompt-copy-cho-bước-tiếp-theo).

Không đưa log/hash/operation IDs vào chat trừ khi cần giải thích vấn đề. Không
dán toàn danh sách alerts hoặc tự viết reviewer approval. Zero alerts không đồng
nghĩa an toàn, đủ file không đồng nghĩa hoàn tất nhiệm vụ. Chỉ audit/sửa skill thì
trả kết quả sửa skill và kiểm tra tài liệu, không áp mẫu như vừa scan product.

### Rà tình huống bàn giao

Kiểm bằng đọc/đối chiếu tài liệu và artifact đã có, không rerun campaign chỉ để
kiểm packaging; các trường hợp này không thêm gate thực thi:

- Một track/nhiều track: cùng cấu trúc ba thành phần, provenance rõ từng alert/run;
  không bắt folder/ALERTS riêng theo track hoặc báo cáo văn xuôi.
- Đường dẫn sai: nêu kiểm tra tồn tại/loại và đường dẫn cần sửa; không đoán target.
  Source hợp lệ chưa có deployment: giữ discovery, chưa gửi traffic hoặc gán sign
  của deployment cũ. Docker không khả dụng: tiếp tục source discovery độc lập.
- Chat mới cùng sign: tìm lại folder cũ qua RUN/manifest và tiếp tục ở đó. Build mới
  của cùng sign: giữ folder, tách run/build/verdict. Khác environment/binding hoặc
  chưa chứng minh cùng sign: không trộn; folder cũ mất quyền truy cập: hỏi cách xử
  lý thay vì tạo folder thay.
- Zero alerts: danh sách rỗng với số nhóm/instances đúng, RUN giữ traffic, coverage,
  limitations và phần chưa làm; không suy an toàn.
- Blocked trước traffic khi folder gốc đã xác định: RUN ghi việc thực đã làm,
  lý do/điều kiện tiếp tục và phạm vi chưa kiểm; evidence chỉ chứa thứ có thật,
  không giả native report/status. Input sai hoặc sign chưa rõ thì báo đúng phần
  thiếu, không tạo folder/manifest runtime giả để đủ bộ file.
- Scan partial: giữ phần đã kiểm và độ sâu/vector thực tế, các nhánh chưa làm và
  raw statuses; không nâng subset thành hoàn tất track/nhiệm vụ.
- Retry: chọn kết quả cho đúng subset, giữ failure/provenance và không cộng lặp
  occurrence. Không mất finding cũ chỉ vì retry chưa tái hiện.
- Outcome chưa rõ hoặc producer còn sống: journal/readback và reconcile theo
  contract; không chủ động bàn giao thiếu người theo dõi hoặc replay. Mất
  credentials/controller: không gọi login mới là resume phiên cũ.
- Chỉ một track được giao: không kéo bốn track khác thành nghĩa vụ. Tổng hợp nhiều
  track từ nhiều thời điểm: giữ build/time/track và trạng thái claim riêng, không
  trình bày là một scan hay một verdict hiện tại.
- Chỉ đọc evidence cũ: RUN/chat nói rõ không có traffic mới, giữ source/run/time
  lịch sử và thao tác readback lần này; không gọi tổng hợp là scan mới.



FE anonymous có transport/journey research lane riêng: đọc [FE anonymous research](fe-anonymous-research.md) khi nhánh FE được chọn. Không ép qua backend HTTP binding; backend-only giữ prerequisites cũ.
