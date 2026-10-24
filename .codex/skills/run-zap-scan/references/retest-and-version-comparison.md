# Retest và so sánh kết quả theo phiên bản

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Chỉ đọc khi cần trả lời “đã sửa chưa?”, “lần này thay đổi gì?” hoặc mục tiêu chọn
repeatability/qualification. Scan ban đầu và [handoff thường](product-assessment-handoff.md#4-điều-kiện-kết-thúc-và-trả-kết-quả)
không phải có fixed build B hoặc comparison pass. Đây là documentation, không
thêm runner/schema, quyền scan/build/fixture hoặc approval gate.

Tra [loại câu hỏi](#chọn-loại-câu-hỏi), [compatibility](#kiểm-tính-tương-thích-theo-claim),
[retest tối thiểu](#chọn-retest-tối-thiểu), [tools](#công-cụ-hiện-có-và-giới-hạn),
[lịch sử/current](#giữ-lịch-sử-và-current-selection).

## Chọn loại câu hỏi

- **Rerun cùng build:** quan sát lặp lại workload/case trên build đó, có thể khác
  fixtures. Chỉ gọi repeatability khi điều kiện của contract tương ứng đã kiểm;
  không là remediation regression hoặc proof fix.
- **Retest finding trên build đã sửa:** cần finding gốc, intended fix và build B
  thực được chọn cùng provenance/deployment. Trả lời finding/condition cụ thể,
  không chứng nhận mọi vector hoặc cả product đã an toàn.
- **Diff report:** mô tả nhóm/instances mới, không thấy lại hoặc thay đổi giữa
  hai tập kết quả. “Resolved” của công cụ diff chỉ có nghĩa theo contract của nó;
  không tự nâng thành product fix nếu thiếu exercise/compatibility/triage.
- **Qualification runner/contract:** dùng proof/controls/pair/interruption thật
  của đúng version và subset. Unit/control/compare pass không là full product
  qualification hoặc security/reviewer sign-off.

Ghi loại câu hỏi trước chọn công cụ; không dùng “regression pass” cho cả bốn loại.
Thiếu build B thì product remediation retest còn pending/not-run với dependency
cụ thể; same-build rerun, offline replay hoặc scanner fixed fixture không thay B.
Không tự sửa/build product để tạo fixed build cho một yêu cầu scan/handoff.

## Kiểm tính tương thích theo claim

Đọc nguồn/manifest/report của hai phía trước kết luận. Ghi trong RUN tổng hợp
hoặc reference hiện có theo [hợp đồng bàn giao](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc): baseline/current run và finding refs; target/environment/binding; source
ref/dirty state và build/image provenance; scope/method/path/input/vector/branch;
rules thực chạy/add-on versions/policy; executor/profile; actor/role/owner relation;
fixture state/oracle/controls; execution/auth/terminal/readback và thời điểm.

Tính tương thích phụ thuộc câu hỏi: retest cố ý đổi build B, còn repeatability
cần cùng build theo contract. Dynamic actor/object IDs không phải byte-for-byte
bằng nhau nhưng quan hệ, state và input phải đủ tương đương cho claim; đừng dùng
identity khác che thiếu owner/populated state. Source ref, image ID và running
binary/build là dữ kiện riêng, không tự coi một thứ attests thứ còn lại.

Nếu scope mới hẹp hơn, chỉ so phần giao nhau có bằng chứng thực thi, giữ phần
ngoài giao nhau là chưa retest/unresolved. Rules/add-ons/actor/fixture khác có thể
làm alert biến mất; nêu drift và ảnh hưởng. Drift chưa giải thích được thì claim
liên quan inconclusive, không bỏ record hoặc hạ denominator để ép pass. Không
nhất thiết chặn handoff các observations độc lập đã đủ bằng chứng.

Image metadata ID khác cần dữ liệu phù hợp với claim, không tự coi code khác hay
tương đương. Historical finalsource auth D/E có local comparison cho complete
filesystem layers, OS/architecture và runtime config, cùng JAR; bản comparison
mặc định inconclusive được giữ cùng bản có image evidence. Đây là local observation
cho scanner images được so, không source-to-image attestation hoặc quyền bỏ target
build drift. Xem saved comparison (historical dev artifact, not bundled).
Ví dụ lịch sử này không tự chứng minh images/deployment hiện tại tương đương.

## Chọn retest tối thiểu

Từ finding gốc chọn đúng input/condition, actor/object/state và quan sát đã gây
phát hiện; chỉ thêm positive/negative control liên quan nếu có phương tiện/quyền.
Control phải phân biệt đường kiểm còn hoạt động với điều kiện đã mất; không mở
toàn bộ ba track, mọi vector hoặc toàn campaign chỉ vì một finding cần retest.
Giữ native rule/severity/confidence và [assessment riêng](alert-triage.md).

Trong task execution được giao: xác minh B/binding/scope/current authority,
executor admission và fixture/oracle trước chạy; không tái dùng raw mutation/start
từ run cũ. Nếu entry không nhận subset đó, ghi tool dependency, không wrapper hoặc
direct bypass. Thiếu fixture/identity/technique thì nói rõ condition chưa exercise;
controls chỉ dùng khi phù hợp, không tự cấp quyền tạo chúng.

Sau lần kiểm, đối chiếu delivered app traffic, auth continuity khi có login,
condition/input/state thực được exercise và response/post-state/oracle phù hợp.
Không có alert chỉ là “không tái hiện trong scope này” nếu bằng chứng chỉ đến đó;
không thành “đã chứng minh fix” khi input bị validation/guard chặn, auth mất hoặc
rule không chạy. Fixed scanner control pass chỉ hỗ trợ technique của control,
không thay retest product B. Đánh giá fix theo câu hỏi đã chọn và proof thật,
không suy toàn-product safe từ một finding không tái hiện.

Ghi expected/observed, evidence refs, mức kết luận và điều chưa biết. Dừng khi đã
trả lời câu hỏi, budget hết hoặc cần build/capability/quyền khác. Chưa retest thì
giữ finding gốc unresolved, không lặp scan để ép alert biến mất hay xuất hiện.

## Công cụ hiện có và giới hạn

Source checkpoint 23/10/2026; xác minh lại parser/source và bundle version khi dùng:

- `scripts/compare_research_runs.py` nhận `--before`, `--after`, `--output` mới;
  optional `--image-equivalence` cho local proof đúng contract. Nó so same-build
  research evidence, không chạy product remediation. Target build khác được giữ
  inconclusive và yêu cầu product regression contract riêng; không bịa flag để
  mở build-B support. Image exception chỉ cho scanner MCP image theo source.
- `scripts/bola_research.py compare --before ... --after ...` dùng comparator của
  BOLA research bundle mà nó hiểu, so pins/binding/logical cases/fresh fixtures.
  Không tự nhận common/continuation expanded bundle hoặc mọi report format.
- `scripts/w10_regression.py` có prepare/compare/verify cho request/bundles W8/W9
  active/unified tương thích theo `regression.py`. Đây không là generic comparator
  cho mọi product/pm-alerts hoặc tự chạy build B; bounded synthetic result không
  tự là R1/R2 admission/product remediation pass.

Các tool trên được source-read, không được chạy trong task sửa skill. Không tạo
API/flag/schema cho generic multi-run diff, portable export hay retention index.
So sánh thủ công trong tài liệu dẫn xuất là manual/source review, không gọi là
tool replay/independent validation. Giữ failures/exit semantics đúng contract.

## Giữ lịch sử và current selection

Tạo tài liệu dẫn xuất/retest namespace mới ngoài sealed bundles. Map finding gốc
→ retest evidence/build/time/subset và outcome trong trường/tài liệu hiện có;
không sửa native classification, status, manifest hoặc historical verdict. Giữ
finding không thấy lại ở mục lịch sử/unresolved theo proof; không tự xóa vì run
mới rỗng. Chọn current theo scope/pins/evidence, không chỉ folder mới nhất; lần
retest hẹp không thay toàn baseline cho các findings chưa kiểm.

Dùng [claim mapping và dedup](product-assessment-handoff.md#mẫu-handoff-ngắn-và-claim-mapping)
để không cộng repeat/retest thành bug mới. Handoff nêu claim nào đã được hỗ trợ,
claim nào inconclusive/not-run và dependency. Không thêm binary attestation hoặc
independent approval thành gate chỉ để đọc/bàn giao ordinary scan.
