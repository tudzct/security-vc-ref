# Retention, stop và recovery nhiều lượt

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Chỉ đọc khi nhiều attempts làm khó theo dõi dữ liệu/resource, hoặc cần diễn giải
stop/recovery đã quan sát. Không là checklist fault/HA cho mọi scan, không tự cấp
quyền cleanup/DB/credential recovery. Task sửa skill chỉ thiết kế hướng dẫn và đọc
saved evidence; không thực hiện hành động vận hành dưới đây.

Tra [retention](#tổng-hợp-retention-từ-ledger-có-sẵn), [stop](#report-stop-theo-event-thật),
[cap/fault proof](#cap-và-mức-proof), [recovery](#recovery-khi-outcome-chưa-rõ).

## Bàn giao qua chat và trạng thái sống

RUN tổng hợp và journals/artifacts hiện có là nguồn tiếp tục qua chat. Trước khi
chủ động đề nghị chat mới, ghi product sign/folder gốc, target/environment/build,
scope cùng nguồn authorization thật, track/run/attempt được chọn, thao tác/coverage
và gaps, operation/producer terminal hoặc unknown, fixtures/resources còn giữ,
ownership/cleanup/retention, evidence refs và bước tiếp theo. Chỉ chuyển tại điểm
dừng đã xác minh theo executor; không bỏ producer đang chạy không người theo dõi.
Folder gốc giữ nguyên cho cùng sign, run/attempt mới có output riêng; sealed bundle
cũ không bị ghi đè hoặc chuyển chỗ. Xem [quy trình nhiều chat](product-assessment-handoff.md#quy-trình-nhiều-giai-đoạn-và-chat).

Sau gián đoạn ngoài ý muốn, chat mới đọc journal/evidence trước, kiểm lại quyền
còn hiệu lực, binding, identity, resource và outcome sống rồi mới làm việc phụ
thuộc. Tóm tắt do agent viết không tự là authorization. Checkpoint không bảo đảm
resume; session/controller/credential mất thì không dùng login mới để gọi là tiếp
tục cùng phiên. Unknown outcome tuân theo [recovery](#recovery-khi-outcome-chưa-rõ),
không phát lại mutation/start mù quáng.

## Tổng hợp retention từ ledger có sẵn

Khi cần, ghi vào RUN tổng hợp hoặc reference hiện có ngoài sealed bundles theo
[hợp đồng bàn giao](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc), không bắt
retention index/report riêng hoặc tạo DB index/schema/service mới. Từ fixture ledger, cleanup/readback
và run journal đã có, ghi cho mỗi nhóm dữ liệu/resource:

- Run/attempt, product/environment/binding và source/time của evidence; loại
  object/resource, actor/owner relation, creation/cleanup refs và exact IDs đã
  verified khi có. Dùng namespace/binding + loại object + ID, không coi số ID tự
  duy nhất giữa deployments hoặc bảng. Credential chỉ private reference.
- Độ đầy đủ: exact IDs đã xác minh; chỉ biết owner nhưng chưa enumerate đủ; hoặc
  ownership/ID chưa rõ. Tách known subset khỏi tổng chưa biết, thiếu ledger không
  phải 0 rows. Không đoán IDs hoặc query rộng DB để làm index có vẻ đầy đủ.
- Lý do còn giữ: không có delete API, phục vụ case/retest đã chọn, failed attempt/
  unknown cleanup, hoặc lý do có nguồn khác. Thời điểm ledger là historical, không
  tự chứng minh dữ liệu/resource vẫn còn hoặc đã mất hiện tại.
- Khả năng cleanup thực: API/entry nào, quyền nào còn hiệu lực, identity/ownership/
  binding và post-delete observation nào cần; unsupported hoặc chưa xác minh ghi
  đúng. Đây là inventory khả năng, không chỉ thị tự cleanup.

Dedup references tới cùng object trong nhiều report khi có provenance đủ, giữ
membership của các attempts; không cộng cùng ID hai lần hoặc trộn IDs của binding
khác. Knowledge schema/helper có thể dùng chung, quyền/credential/rows không tự
chuyển run. Nếu ledger mâu thuẫn, giữ nguồn và uncertainty, không sửa lịch sử.

Tách **scanner resources** (container/network/volume/operations thuộc run) khỏi
**product fixtures** (user/account/goal/order...). Scanner cleanup clean không có
nghĩa mọi fixture đã xóa; fixture retained vì không có API DELETE không tự là lỗi
vận hành. Account cascade chỉ chứng minh phần owned state đã quan sát, không
global DB clean. Thiếu API không cấp quyền SQL delete/reset. Giữ năm raw status
theo contract, giải thích retained/unknown riêng, không tự đổi status thành pass.

Historical auth `RETAINED_FIXTURES.json` giữ known owners/IDs nhưng không assert
complete enumeration của failed attempts; không biến known goals thành total.
Xem saved retention (historical dev artifact, not bundled).
Đây là ví dụ lịch sử, không current inventory hoặc quyền dọn dữ liệu.

## Report stop theo event thật

Cho đúng run/operation, ghi từ journal/status/accounting có sẵn: stop intent →
ACK nếu nhận được → terminal đã quan sát; timestamps/timezone hoặc monotonic
clock và mapping nếu phải so nhiều nguồn; producer/resource IDs và provenance.
Tách stop request được gửi, tool ACK, producer terminal, passive settle/report
readback và cleanup. Progress100 hoặc ACK một mình không chứng minh mọi producer
terminal hay không còn request trên đường truyền.

Nêu in-flight/start/forward observations trước/sau intent/ACK theo phương tiện đo,
latency/window đã quan sát và phần không đo được. ACK mất/chưa có terminal thì
ghi chưa xác minh, không tự tính duration0 hoặc zero-inflight. Stop còn in-flight
không bị che bằng cleanup clean; mô tả outcome/giới hạn và phần nhánh bị gián đoạn.
Không cộng native history records như packet count hoặc wire attestation.

Historical auth interruption có 13 active history records bắt đầu giữa stop
intent và ACK, 0 observed sau ACK theo history accounting; không wire-level
zero-inflight proof. Giữ đúng basis và các mốc riêng trong
saved interruption review (historical dev artifact, not bundled).
Anonymous STOP_ACCOUNTING có before/after và zeroInstantForwardingClaim=false;
không lấy proof của track này bảo đảm stop của track khác.

## Cap và mức proof

Đọc limits/calibration của đúng executor và [resource preflight](resource-preflight.md).
Monitored artifact/output cap là phát hiện qua observations, có thể overshoot giữa
samples hoặc lúc export/cleanup/evidence cuối; không là filesystem hard quota.
Ghi cap, bytes/time/measurement scope thực đo và overshoot nếu có; không hạ cap,
xóa evidence hoặc đổi status để che vượt. Source có check không chứng minh runtime
đã enforce hard quota hay calibrated mọi workload.

Phân biệt source design, unit/local fault test, runtime owned control và actual
product fault observation. Ghi failure domain: kill child nhưng controller còn
credentials, hay mất cả controller/session; có wire/state/readback nào thực sự
quan sát. Child-kill reconcile/lost-response với controller sống không chứng
minh whole-session recovery. Natural expiry khác synthetic auth loss theo
B4 (tài liệu lịch sử không đi kèm).

Nếu cần fault injection để trả lời câu hỏi mới, đó là nhiệm vụ riêng được giao,
có resource ownership, scope/budget và executor phù hợp. Không kill/drop response/
restart một lần để “nâng chất lượng” mọi scan. Thiếu proof giữ limitation và bàn
giao phần đã kiểm, không tự mở fault/HA campaign.

## Recovery khi outcome chưa rõ

Lost ACK của mutation/start là unknown outcome, không coi failed rồi gửi lại.
Giữ durable intents/pending/ACK, exact allocation/resource/operation IDs và
partial artifacts. Trong scope được phép, dùng inventory/readback thích hợp để
reconcile; dừng/cleanup chỉ đúng owned resources theo entry hỗ trợ, không shared
stop-all hoặc cleanup product rộng. Không viết command retry giả định.

Nếu mất cả session/controller/credentials hoặc binding không còn rõ: ghi không
có proof tiếp tục phiên; không mượn token/fixture cũ hoặc login mới rồi gọi resume
cùng session. Đọc evidence còn lại, xác minh authority/binding/identity/ownership
hiện tại trước hành động phụ thuộc; thiếu thì giữ partial/unknown. Session mới
khi được giao là run/observation mới, không replay mutation/start cũ để khép ledger.

Giới hạn source checkpoint 23/10/2026:

- Anonymous `be_anonymous_research.py recover PATH` đặt STOP và cleanup scanner
  namespace bằng DockerRuntime, ghi recovery journal/result riêng; không tiếp tục
  product mutation hoặc chứng minh fixture cleanup. Đây là action có tác động,
  không lệnh read-only để audit. Nó còn chạm `config/STOP` ở root cũ; không gọi là
  chỉ ghi ngoài bundle. Xác minh đúng bundle/path, scope/ownership và ảnh hưởng tới
  artifact đã seal trước khi dùng; không sửa manifest cũ để che thay đổi.
- Auth `ResearchRun` có stop records/terminal và lost latch trong phiên; source
  đó không tạo generic whole-session restart/resume CLI hoặc credential recovery.
- BOLA direct có unknown-outcome/no-retry journal; continuation fault proof khi
  controller còn memory không là recovery sau mất toàn controller. Không suy
  subcommand resume từ việc có verify/compare.

Không prune, down-v/reset DB, xóa evidence, xoay keys hoặc đổi credential/binding
để làm recovery pass. Chỉ ghi cleanup đã ACK/verified đúng phạm vi; unknown giữ
để reconcile. Báo phần đã dừng/terminal/retained, phần chưa biết và dependency tiếp
theo trong RUN/reference bàn giao hiện có. Không tự tạo retention engine, HA guarantee hoặc
approval gate cho ordinary scan.
