# Khắc phục lỗi cục bộ để tiếp tục assessment

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Áp dụng trong assessment đang được giao, khi lỗi công cụ/quy trình hoặc prerequisite
cục bộ cản bước cần thực hiện. Mục tiêu là tiếp tục công việc bằng bằng chứng thật.
Chỉ sửa skill/status/read evidence thì giữ đúng tác vụ đó; tài liệu này không tự
khởi chạy product HTTP, sửa implementation hay rerun assessment trong lượt chỉ sửa skill.

## Phạm vi sửa

Yêu cầu assessment bao gồm chẩn đoán và bản sửa cục bộ tối thiểu, có thể review,
cần thiết để tiếp tục cùng product/track đã được giao: plan/metadata dẫn xuất,
orchestration, adapter/recipe, parser, capture/checker, logging, cấu hình hoặc lỗi
implementation của scanner/runner đang dùng. Đọc AGENTS, HEAD/dirty state và code
liên quan; giữ thay đổi sẵn có. Build/test phần sửa và provision lại scanner riêng
thuộc run khi thực sự cần và được contract vận hành cho phép. Không yêu cầu user
giao thêm một task sửa scanner cho từng lỗi nhỏ nằm trong quy trình này.

Thiếu capability/proof của entry chưa là lý do đủ để kết thúc: kiểm source và đường
thực thi khác phù hợp cùng product/profile trước; nếu bổ sung hẹp vào adapter/entry
hiện có giải quyết được phần nhiệm vụ đang chặn, triển khai và kiểm chứng phần đó.
Giữ tiêu chí guard/authority/identity/resource/post-state của contract; chỉ chạy
vector mới sau khi implementation/proof và admission thật đã đủ. Không đổi registry,
allowlist hay nhãn supported đơn thuần để vượt rejection. Phát triển engine/kiến trúc
mới, thay contract bảo đảm hoặc mở mục tiêu kiểm thử là phạm vi khác; ghi rõ phần
vượt bản sửa cục bộ và tiếp tục nhánh còn thực hiện được.

Sửa công cụ không cấp quyền sửa nghiệp vụ/lỗ hổng sản phẩm, tạo fixed product build,
đổi DB/role/quyền actor, restart target/shared stack, quét host khác hoặc tăng caps.
Credential/fixture phải có nguồn hợp lệ. Retention research vẫn cần sự chấp nhận rõ;
cleanup chỉ dùng exact ownership và quyền cleanup đã có. Không tự xóa evidence/DB,
prune Docker, quit app, chuyển dữ liệu người dùng hay hạ reserve để chữa thiếu disk.
Khi cần những hành động đó, chỉ hỏi phần còn thiếu sau khi đã chuẩn bị chẩn đoán và
phương án cụ thể; không hỏi lại quyền đã có.

## Vòng khắc phục và tiếp tục

1. **Giữ trạng thái thật.** Dừng nhánh/producer theo contract khi prerequisite mất;
   giữ error, journal, scan/operation IDs, request/response và pins. Phân biệt chưa
   dispatch, đã ACK, đã terminal và outcome unknown trước khi phát công việc mới.
   Lỗi chỉ lưu exception type cần bổ sung logging an toàn cho lần sau; không biến
   suy luận nguyên nhân thành log gốc đã quan sát.
2. **Chẩn đoán nguyên nhân.** Đối chiếu nguồn, schema, response thật và trạng thái
   cục bộ cần thiết. Tách lỗi của plan/orchestrator, bug collector/checker, thiếu
   implementation/proof, thiếu credential/fixture hợp lệ và tài nguyên. Xác định
   case bị ảnh hưởng cùng nhánh độc lập tiếp tục được; không dùng “unsupported”
   hoặc “resource-blocked” chung thay chẩn đoán.
3. **Sửa có căn cứ.** Chọn thay đổi nhỏ nhất giải quyết nguyên nhân và giữ đích
   kiểm thử. Lưu baseline/diff ngoài bundle đã seal. Không sửa frozen plan/raw
   evidence để pass; tạo amendment/plan mới khi cần đổi metadata hoặc source pins.
   Với capture/checker, đọc semantics đầy đủ của response; không bỏ field/assertion,
   mở capture tùy ý hoặc nới expectation chỉ để kết quả hết inconclusive.
4. **Kiểm tra trước khi phát lại.** Dùng test tập trung và positive/negative controls
   phù hợp: parse đủ response, vẫn phát hiện disclosure/side effect, vẫn block
   unknown/malformed input và scope sai. Với admission/vector, chứng minh guard
   delivery, attribution và oracle liên quan. Kiểm binary/image/source pin nếu
   build lại; test pass chưa là bằng chứng traffic product đã chạy.
5. **Tiếp tục đúng phần thiếu.** Kiểm lại authority, binding, actor, fixture state,
   resource và gate hiện hành; tạo run/output mới khi contract yêu cầu. Chỉ retest
   claim/case bị ảnh hưởng và phần phụ thuộc, không rerun toàn campaign để tăng số
   pass. Lost ACK phải reconcile exact allocation/state; không retry mutation hay
   scan start mù quáng. Bản sửa checker có thể replay offline với source mới trong
   bản dẫn xuất riêng; giữ checker/verdict lịch sử và không gọi replay là traffic mới.
6. **Đối chiếu nhiệm vụ.** Giữ failure → fix → validation → continuation → outcome
   trong RUN tổng hợp hoặc reference hiện có theo [hợp đồng bàn giao](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc). Chỉ khép gap khi có evidence đủ cho claim. Trả
   alerts từng phần trong lúc khắc phục, nhưng tiếp tục nhiệm vụ; handoff không tự
   là điểm dừng của một lỗi cục bộ còn sửa được.

Không retry nguyên thao tác khi nguyên nhân/prerequisite chưa đổi. Khi lỗi lặp,
xem lại giả thuyết và đường khắc phục thay vì loop start/build/scan. Nếu chỉ còn
cách vượt quyền/contract, cần input hoặc thao tác bên ngoài, hoặc thực sự không đủ
tài nguyên để sửa/kiểm chứng an toàn: bàn giao partial với các cách đã kiểm/thử,
bằng chứng, dependency còn thiếu và bước tiếp tục cụ thể. Đây là điểm dừng sau
chẩn đoán/khắc phục hợp lệ, không phải lựa chọn mặc định ngay khi gặp lỗi đầu tiên.

## Resource và prerequisite cục bộ

Theo [resource preflight](resource-preflight.md), giữ threshold của runner. Khi sát
reserve hoặc đã fail sau provisioning, tính cả tăng trưởng đã quan sát và workload
đồng thời; tuần tự hóa các bước nặng, tránh build/copy trùng, tái sử dụng artifact
đúng pin nếu entry hỗ trợ và cleanup resource tạm của chính run theo quyền hiện có.
Sửa lỗi đo/cấp phát nếu có proof, không đổi threshold thành pass. Đo lại sau thay
đổi trước khi retry; không suy đủ từ một snapshot sát gate hoặc dừng vĩnh viễn chỉ
vì snapshot cũ thiếu. Nếu cần thêm disk/quyền cleanup thì nêu chính xác phần thiếu;
không tự xóa artifact đã seal. Đường credential/fixture hợp lệ tự resolve được
trong scope phải được thực hiện, không đẩy thành input PM phải tự điền.

## Đọc kết quả sửa

Sửa skill chỉ chứng minh workflow đã thay đổi. Sửa code và focused tests chỉ chứng
minh phần implementation được kiểm. Chỉ execution/readback mới khép claim scan;
policy acceptance/qualification/release sign-off vẫn có nghĩa riêng. Giữ năm raw
status độc lập, không sửa bundle failed/inconclusive cũ thành pass. Các reference
checkpoint mô tả capability tại thời điểm của chúng; sau sửa phải ghi proof mới,
không dùng đoạn mô tả cũ làm lý do bỏ qua việc đánh giá khắc phục.


FE anonymous có transport/journey research lane riêng: đọc [FE anonymous research](fe-anonymous-research.md) khi nhánh FE được chọn. Không ép qua backend HTTP binding; backend-only giữ prerequisites cũ.
