# Playbook triage theo tình huống

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Dùng khi alert có context phức tạp hoặc dễ nhầm nguồn/ảnh hưởng. Alert đơn giản
chỉ cần [triage cơ bản](product-assessment-handoff.md#triage-alert-theo-bằng-chứng).
Tra đúng nhóm: [error/debug](#errordebug), [header/version](#headerversion),
[auth/session](#authsession-informational), [injection](#injection),
[guard/control](#guardsyntheticcontrol), [BOLA/business](#direct-bolabusiness).
Đây là một nguồn chi tiết bổ sung cho triage cơ bản, không là checklist bắt chạy
mọi playbook hoặc yêu cầu attribution toàn bộ messages trước bàn giao.

Trong mỗi assessment dẫn xuất, nói rõ điều đã biết, chưa biết, ảnh hưởng có cơ sở
và bước tiếp theo nếu cần. Giữ native rule/severity/confidence, phân loại gốc và
failed observations; dùng trường/mô tả hiện có hoặc technical note, không thêm
enum/schema hoặc reviewer disposition. Cùng rule ID nhưng khác actor/endpoint/
response origin có thể cần assessment riêng. Không gộp chỉ vì trùng rule ID.

Xác minh tối thiểu bên dưới chỉ thực hiện trong assessment có quyền và executor
hỗ trợ. Khi chỉ sửa skill hoặc đọc saved evidence, chỉ walkthrough/offline đọc
file; không phát traffic. Dừng từng nhóm khi thiếu raw/access, hết budget, không
thêm thông tin hoặc cần quyền/capability khác; ghi chính xác phần thiếu. Các mức
kết luận dưới đây là cách diễn đạt trong tài liệu, không thay classification gốc.

## Error/debug

**Dùng khi:** match có thể là schema, example, docs hoặc runtime error/debug text.
**Đọc:** request/response đầy đủ liên quan, URL/content type, match quanh ngữ cảnh,
nguồn response và evidence runtime/source sẵn có. Status và snippet riêng lẻ
không đủ phân xử. Docs cũng có thể lộ thông tin thật, không mặc định false positive.

**Xác minh tối thiểu:** đối chiếu match với schema/example hoặc actual error body;
nếu cần và được phép, so baseline hợp lệ với request lỗi hữu hạn đúng scope.
Không cố gây crash hay đọc dữ liệu ngoài scope để nâng confidence. Nếu không có
proof lỗi runtime, dừng ở nhận xét về nội dung đã quan sát, không suy exploit.

**Decision walkthrough:** historical finalsource selected anonymous F có 90022/
10023 khớp text schema ở `/docs-json` HTTP 200 theo
closure đã lưu (historical dev artifact, not bundled).
Đọc context docs → giữ native alert → ghi quan sát docs-text match, runtime error/
stack trace và exploit chưa chứng minh → đề nghị đối chiếu actual error response
nếu câu hỏi còn đáng kiểm. Đây là minh họa lịch sử, không là triage mới kết luận
vulnerability hay false positive; HTTP 200 không quyết định kết luận.

## Header/version

**Dùng khi:** alert chỉ ra response header, banner hoặc version string.
**Đọc:** tên/value đã giảm dữ liệu cần thiết, response cụ thể, origin app/proxy
nếu có provenance, điều kiện response và mức lộ cho actor trong scope. Không suy
nguồn app chỉ từ tên header; có thể proxy thêm/đổi header.

**Xác minh tối thiểu:** đối chiếu response và cấu hình/source có sẵn; so một
response đại diện khác nếu cần, được phép. Chưa xác định producer thì ghi unknown,
không bắt truy toàn bộ hạ tầng. Version string không tự chứng minh binary/version
thực hoặc exploitability; không tra CVE không liên quan. Nếu mục tiêu cần đánh giá
CVE, dùng advisory/tài liệu chính thức cho đúng product/version/config, ghi mức
khớp và điều chưa xác minh.

**Decision walkthrough (giả định):** thấy `Server` trong response qua proxy → xác
nhận header được trả → producer chưa xác định khi thiếu config → ảnh hưởng hiện
có cơ sở là lộ thông tin nhận diện → dừng hoặc yêu cầu đối chiếu cấu hình đúng
producer khi cần khắc phục. Không biến header observation thành exploit đã xác nhận.

## Auth/session Informational

**Dùng khi:** công cụ nhận diện auth/session mechanism hoặc dấu hiệu quản lý phiên.
**Đọc:** mô tả/evidence của rule trong report, vị trí nhận diện request/response và
context actor. Tra rule docs/source đúng add-on/version nếu semantics chưa rõ;
không đoán ý nghĩa chỉ từ tên rule hoặc presence của token.

**Xác minh tối thiểu:** xác định công cụ đã nhận diện gì từ bằng chứng sẵn có.
Token nhận diện trong traffic đúng scope không tự là token leak hoặc lỗi phiên.
Muốn kết luận leak cần evidence về disclosure tới bên không được phép; lỗi phiên
cần evidence đúng hành vi vi phạm, khác với token được tìm thấy trong private raw.
Không copy value vào tài liệu chia sẻ hoặc tự mở lifecycle test.

**Decision walkthrough:** historical ByteMe retry có Informational 10111/10112
trong report track đã lưu (historical dev artifact, not bundled)
→ đọc nội dung nhận diện trong report → nhận xét thông tin hỗ trợ
scan, chưa có proof lỗi phiên từ detection đó → ghi ngắn, không buộc exploit hay
đợi expiry. Protected identity/monitoring là proof khác; Informational không thay
proof đúng actor. Ví dụ lịch sử này không là kết luận leak mới.

## Injection

**Dùng khi:** alert gợi ý injection hoặc evidence payload/response còn mâu thuẫn.
**Đọc:** exact input/vector/parameter, baseline có nghĩa, payload thực tới app hay
bị guard/validation chặn, response difference được native rule viện dẫn, actor,
trạng thái dữ liệu và khả năng lặp lại. Enabled rule, terminal hoặc count không
thay delivered evidence; thiếu per-message attribution ghi unavailable đúng mức.

**Xác minh tối thiểu:** nếu được phép và có giá trị, so baseline với một probe
hữu hạn ít tác động qua executor được admit, giữ các biến khác tương thích và
readback cần thiết. Không dùng payload phá hoại, dump DB, đọc dữ liệu ngoài scope
hoặc mở vector chưa admit chỉ để nâng confidence. Nếu không thể tái hiện, giữ
native alert và lý do; không tự xóa hoặc gọi false positive.

**Decision walkthrough (giả định):** native injection alert có response difference
nhưng chưa replay và baseline bị validation → detection tồn tại; chưa biết tới
sink hoặc khác biệt có do validation/state → ghi ảnh hưởng chưa xác nhận, cần
baseline hợp lệ và probe được phép để phân biệt → dừng nếu thiếu capability/budget.
Không có alert trong input đã thử cũng không chứng minh input an toàn.

## Guard/synthetic/control

**Dùng khi:** response có thể do guard rewrite, synthetic fixture hoặc control.
**Đọc:** target binding, request/response, guard log/campaign association và control
labels/pins. Nếu có nhiều matching candidates, giữ ambiguity; không bịa producer
duy nhất hoặc yêu cầu giải hết attribution trước bàn giao mọi nhóm khác.

**Xác minh tối thiểu:** đối chiếu saved records để phân biệt app-forwarded và
guard/control-generated. Chưa đủ provenance thì ghi chưa xác định nguồn, không
quy thành product vulnerability. Guard response vẫn có thể tạo native alert;
giữ raw classification và ghi origin/giới hạn trong assessment dẫn xuất.

**Kết luận/dừng:** control có finding chỉ hỗ trợ technique của control đó, không
là finding trên product. Guard block/rewrite không tính useful product coverage.
Historical finalsource auth có guard rewrites và DELETE seed; chúng không là
active app exercise hoặc active DELETE fuzz. Không replay control mặc định chỉ
để phân loại alert đã có evidence.

## Direct BOLA/business

**Dùng khi:** observation từ direct client, business assertion hoặc ownership case.
**Đọc:** nguồn policy/expected (requirement, agreement hay source hypothesis),
actor và owner/object/relation/state, request/response, disclosure hoặc side effect,
controls/post-state và capture completeness. Tách policy uncertainty khỏi lỗi
projection/checker và observed outcome.

**Xác minh tối thiểu:** đối chiếu owner positive/cross-owner và state đã lưu;
chỉ read/probe bổ sung nếu quyền/executor cho phép và giúp trả lời câu hỏi. Status
denial không tự chứng minh không mutate; state observation chỉ bao phủ phần đã đọc.
Nếu `unknown-projection`, dừng kết luận phụ thuộc capture và ghi dependency checker;
không bỏ field/đổi expected để pass. Nếu thiếu policy, nêu câu hỏi nghiệp vụ cụ thể.

**Kết luận/dừng:** mô tả policy, observed disclosure/side effect, độ chắc chắn và
bước khép uncertainty. Business finding có severity do agent gán phải ghi đúng
nguồn; không gán native rule ID giả hoặc đổi tên thành ZAP alert. Relation chưa
populated vẫn chưa kiểm, kể cả relation khác đã pass. Không cần mở hết roles hay
case space để bàn giao observation đúng phạm vi.
