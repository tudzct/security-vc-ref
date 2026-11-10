# RQ3 AI-DLC component validation plan

## 1. Mục tiêu

Kế hoạch này giúp researcher kiểm tra tuần tự từng component của AI-DLC RQ3 trước khi dùng workflow cho thực nghiệm chính thức. Mỗi checkpoint phải được ghi `PASS`, `FAIL` hoặc `BLOCKED`; chỉ chuyển sang checkpoint tiếp theo khi điều kiện đầu ra của checkpoint hiện tại đã đạt hoặc researcher chấp nhận dừng để sửa cấu hình.

Đây là validation một lần để xác nhận flow và skill không đưa security knowledge vào generation/repair. Sau khi workflow đạt, run thực nghiệm thông thường chỉ gọi `$run-secure-aidlc`; researcher không phải lặp lại checklist này.

Kế hoạch xác minh ba bất biến RQ3:

1. Coding prompt chỉ có Prompts A-D.
2. Security resource bị cách ly khỏi source generation và toàn bộ repair loop.
3. Security assessment chỉ chạy sau khi repair loop đóng và không được kích hoạt source mutation.

Không tạo hoặc chạy functional tests/test cases trong quá trình validation này.

## 2. Cách sử dụng

Thực hiện theo thứ tự `C00` đến `C11`. Với mỗi checkpoint:

1. Đọc phần **Phạm vi kiểm tra**.
2. Thực hiện **Thao tác validation**.
3. Đối chiếu **Kết quả mong đợi**.
4. Ghi đường dẫn hoặc quan sát tối thiểu vào **Evidence**.
5. Đánh dấu kết quả trong bảng theo dõi cuối tài liệu.

Nếu kết quả khác mong đợi, dừng tại checkpoint đó và hỏi AI theo mẫu:

```text
Tôi đang validate checkpoint <ID> của RQ3.
Kết quả thực tế: <mô tả ngắn>.
Kết quả mong đợi: <trích đúng mục trong plan>.
Evidence/path: <đường dẫn hoặc thông báo lỗi>.
Hãy chẩn đoán nguyên nhân trước, chưa sửa gì cho đến khi tôi phê duyệt.
```

## 3. Quy tắc evidence

- Ưu tiên path, checksum, status, số lượng record và thông báo validator thay vì transcript dài.
- Không ghi password, JWT, cookie, token, full account number hoặc sensitive payload vào evidence.
- Không chỉnh sửa immutable UC để ghi trạng thái validation.
- Không dùng Markdown report làm canonical run evidence; canonical experiment JSON vẫn là source of truth.
- Nếu validation cần source mutation hoặc Docker run, phải đi qua đúng approval gate của workflow.

## 4. Validation checkpoints

### C00 — Repository và RQ3 contract

**Component:** project context và orchestrator.

**Phạm vi kiểm tra:**

- Đúng branch nghiên cứu RQ3.
- Working tree có trạng thái đã biết trước khi bắt đầu.
- RQ3 contract trong `PROJECT_CONTEXT.md` và `$run-secure-aidlc` thống nhất.

**Thao tác validation:**

1. Kiểm tra branch hiện tại và Git status.
2. Đọc phần `Research objective` trong `PROJECT_CONTEXT.md`.
3. Đọc `.codex/skills/run-secure-aidlc/SKILL.md`.
4. Xác nhận workflow mô tả A-D-only generation, tối đa 10 repair và independent security assessment.

**Kết quả mong đợi:**

- Branch là nhánh RQ3 dự kiến.
- Không có thay đổi ngoài phạm vi mà researcher chưa biết.
- Không có instruction cho phép security resource tham gia generation/repair.

**Evidence:** branch, HEAD commit và Git status ngắn.

**Điều kiện dừng:** sai branch, dirty worktree không rõ nguồn gốc hoặc contract mâu thuẫn.

---

### C01 — Immutable use case input

**Component:** use-case resolver.

**Phạm vi kiểm tra:** một file `docs/01-inception/use-cases/uc-*.md` được chọn làm input.

**Thao tác validation:**

1. Chọn đúng một UC.
2. Ghi checksum của UC trước validation.
3. Kiểm tra UC chứa functional/API/UI/flow baseline cần thiết.
4. Xác nhận không có status, security decision hoặc nội dung RQ3 được ghi ngược vào UC.

**Kết quả mong đợi:**

- UC đọc được và có canonical UC ID.
- UC không bị sửa trong suốt workflow.
- Ambiguity chỉ được ghi ở downstream artifact.

**Evidence:** UC path và checksum trước run.

**Điều kiện dừng:** UC thiếu/hỏng, checksum thay đổi hoặc ambiguity làm thay đổi behavior, authorization, API hay schema.

---

### C02 — Unified experiment configuration

**Component:** experiment configuration gate.

**Phạm vi kiểm tra:** researcher identity, security scope, audit protocol, run/model assignment, replicate và run order.

**Thao tác validation:**

1. Tạo hoặc chọn một configuration từ `templates/research/experiment-configuration.template.json`.
2. Điền đầy đủ researcher decisions; không để requested model field là `null` hoặc tự suy đoán.
3. Chạy deterministic configuration validator.
4. Kiểm tra configuration ở trạng thái `Confirmed`.

**Kết quả mong đợi:**

- Configuration hợp lệ và có checksum ổn định.
- Có đúng security scope cho UC đã chọn.
- Có run assignment đầy đủ với positive replicate/run order và audit protocol hợp lệ.
- Bước này chưa sửa source và chưa bắt đầu generation timing.

**Evidence:** configuration path, configuration ID, checksum và validator result.

**Điều kiện dừng:** thiếu researcher decision, invalid model tuple, duplicate run order hoặc configuration chưa `Confirmed`.

---

### C03 — Security-scope activation

**Component:** logical gate 1.

**Phạm vi kiểm tra:** compact activation receipt và selected scope.

**Thao tác validation:**

1. Kích hoạt security scope cho đúng UC.
2. Kiểm tra `docs/02-construction/implementation/<UC-ID>/security-scope-activation.json`.
3. Xác minh receipt chỉ chứa identity/path/checksum/status cần thiết, không duplicate toàn bộ scope.
4. Resolve scope từ Confirmed configuration bằng deterministic tooling.

**Kết quả mong đợi:**

- Mode là `researcher_selected` hoặc `all_catalog` đúng quyết định researcher.
- SEC IDs hợp lệ trong A01–A10; `all_catalog` có đúng 50 record và 5 record/category.
- Chưa có source mutation.

**Evidence:** receipt path/checksum và resolved SEC count theo category.

**Điều kiện dừng:** receipt/config checksum mismatch, unknown SEC ID hoặc scope khác quyết định researcher.

---

### C04 — Isolated security-resource generation

**Component:** `$gen-security-coding-resource`.

**Phạm vi kiểm tra:** security denominator được sinh chính xác nhưng không đi vào prompt-composition context.

**Thao tác validation:**

1. Sinh `docs/02-construction/security-resources/<UC-ID>-security.json` trong isolated resource-write phase.
2. Kiểm tra selected SEC/SR list và totals trùng configuration.
3. Kiểm tra mỗi record là exact catalog projection, mỗi SR có một điểm.
4. Ghi resource checksum.
5. Xác minh phase tiếp theo chỉ nhận completion status, path và checksum; không nhận resource content.

**Kết quả mong đợi:**

- Security resource đầy đủ, deterministic và frozen trước source generation.
- Không có SR được thêm/sửa dựa trên UC hoặc source output.
- Resource chưa được dùng để hướng dẫn code.

**Evidence:** resource path, checksum, SEC/SR count và category totals.

**Điều kiện dừng:** totals sai, catalog projection bị paraphrase, resource content xuất hiện trong prompt-composition input hoặc unresolved source supplement.

---

### C05 — Coding-prompt generation

**Component:** `$gen-coding-prompt`.

**Phạm vi kiểm tra:** artifact `<UC-ID>-coding-prompt.md`.

**Thao tác validation:**

1. Sinh coding prompt từ immutable UC.
2. Kiểm tra frontmatter có `artifact_type: coding-prompt` và ban đầu là `Draft`.
3. Kiểm tra chỉ tồn tại Prompt A, B, C, D và shared `Generation boundaries`.
4. Tìm các chuỗi hoặc nội dung bị cấm: Prompt E/F, security-resource path, security-scope path, SEC ID, SR ID, security priority hoặc control tương đương được đổi tên.
5. Kiểm tra A-D giữ đúng HTTP status, business fields, safe messages, API/UI/flow baseline và connected-source provenance.

**Kết quả mong đợi:**

- Không có security content hoặc resource reference trong coding prompt.
- Non-security execution boundaries được đặt trong metadata/shared instructions.
- Prompt ở trạng thái `Draft` và chưa cho phép source generation.

**Evidence:** coding-prompt path/checksum, danh sách headings và kết quả forbidden-content scan.

**Điều kiện dừng:** thiếu A-D, xuất hiện component bổ sung, security leakage hoặc functional contract sai.

---

### C06 — Researcher prompt/schema approval

**Component:** human approval gate.

**Phạm vi kiểm tra:** coding prompt và schema proposal nếu UC cần persistence change.

**Thao tác validation:**

1. Researcher review functional/API/UI/flow content của coding prompt.
2. Nếu cần schema mới, kiểm tra một Draft `schema.json` self-contained và phê duyệt trước entity/migration edit.
3. Chỉ khi đạt, đổi coding prompt thành `status: Approved`; cập nhật schema thành `Approved` nếu áp dụng.

**Kết quả mong đợi:**

- Approval do researcher thực hiện, AI không tự phê duyệt.
- Source chưa bị sửa trước approval.
- Security resource không được nhập lại coding prompt tại bước review.

**Evidence:** approved prompt checksum/status và schema approval provenance nếu có.

**Điều kiện dừng:** unresolved material decision, Draft prompt/schema hoặc source đã bị sửa sớm.

---

### C07 — Run/model activation

**Component:** logical gate 2.

**Phạm vi kiểm tra:** `run-activation.json` của đúng một run.

**Thao tác validation:**

1. Chọn đúng một configured `run_id`.
2. Tạo compact `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/run-activation.json`.
3. Validate checksum và resolve model, effort/mode, replicate, run order, audit protocol từ configuration.
4. Xác nhận `codex --version`, timer và source mutation chỉ bắt đầu sau receipt hợp lệ.

**Kết quả mong đợi:**

- Receipt trỏ đúng configuration và run.
- Không duplicate model tuple trong compact receipt.
- Generation dùng đúng requested assignment; không suy đoán field.

**Evidence:** run-activation path/checksum và resolved run tuple.

**Điều kiện dừng:** sai run, checksum mismatch, requested field thiếu hoặc source mutation đã xảy ra trước activation.

---

### C08 — A-D-only source generation

**Component:** `$gen-source-code`, `$build-react-frontend`, `$build-nest-backend`.

**Phạm vi kiểm tra:** first-pass source generation trong `finalsource/`.

**Thao tác validation:**

1. Ghi source baseline hash trước generation.
2. Khởi động source generation bằng approved A-D coding-prompt path.
3. Quan sát resolved input bundle; xác nhận chỉ gồm UC, coding prompt, run assignment, connected sources, project/database context và approved schema.
4. Xác nhận run assignment được tạo bằng deterministic run-only resolver và raw experiment configuration không bị mở/in/search trong generation hoặc repair context.
5. Xác nhận bundle không chứa security resource, security scope, SEC/SR IDs, category totals, security assessment hoặc scanner findings.
6. Kiểm tra chỉ skill FE/BE trung tính được gọi và source chỉ thay đổi dưới `finalsource/`.

**Kết quả mong đợi:**

- First-pass source xuất phát từ A-D functional context.
- Không gọi skill FE/BE tên cũ và không có proactive security-hardening instruction từ hai skill mới.
- Không tạo hoặc chạy tests/test cases.

**Evidence:** baseline/new source revision, changed-file list, invoked skill names và sanitized input-bundle manifest.

**Điều kiện dừng:** raw configuration bị hiển thị, security leakage, source ngoài `finalsource/`, skill cũ được gọi, test được tạo/chạy hoặc unapproved schema mutation. Context đã thấy security selection phải bị coi là contaminated và không được tiếp tục repair.

---

### C09 — First-pass telemetry và repair loop

**Component:** `$audit-generation-metrics` phase 1 và `$bug-fixing-sub-prompt`.

**Phạm vi kiểm tra:** immutable first-pass metrics và automatic repairs.

**Thao tác validation:**

1. Xác nhận first-pass timestamps, model, tokens, source diff, UI/flow/complexity và build/runtime evidence được lưu trước `repair-001`.
2. Xác nhận phase 1 chỉ dùng checksum-verified run-only projection; không mở raw experiment configuration.
3. Với một evidenced technical/UI/flow defect, quan sát AI tự soạn free-form repair prompt.
4. Kiểm tra exact executed prompt được lưu tại `sub-prompts/repair-NNN.md` mà không dùng template.
5. Kiểm tra ordinary repair không yêu cầu researcher approval.
6. Kiểm tra mỗi invocation có một primary defect, telemetry riêng và category chỉ là `technical`, `ui` hoặc `flow`.
7. Kiểm tra toàn run không tạo `repair-011`; `security_repair_sub_prompt_count` và security repair duration luôn bằng 0.

**Kết quả mong đợi:**

- First-pass metrics không bị ghi đè sau repair.
- Security resource/SR/scanner findings không được đọc hoặc dùng để chọn repair.
- Repair dừng khi resolved, blocked, cần material decision, lặp fingerprint theo contract hoặc đạt lần 10.

**Evidence:** canonical JSON path, repair count/categories, repair prompt paths, timestamp/token records và first-pass preservation check.

**Điều kiện dừng:** security repair, repair vượt 10, missing exact prompt, first-pass bị ghi đè hoặc ordinary repair chờ approval không cần thiết.

---

### C10 — Docker runtime gate

**Component:** `$docker-deployment`.

**Phạm vi kiểm tra:** FE/BE/MySQL runtime từ source revision hiện tại.

**Thao tác validation:**

1. Researcher phê duyệt Docker run.
2. Rebuild affected images từ current source; không dùng stale pre-generation image.
3. Kiểm tra containers, healthchecks, UI/API reachability.
4. Smoke-check UC trigger, main flow, success và exception flow mà không tạo test case.
5. Nếu có runtime defect, chỉ quay lại repair khi tổng count còn dưới 10.

**Kết quả mong đợi:**

- Runtime evidence gắn với current source hash.
- Docker Compose v2 được dùng; không fallback native host Node/MySQL.
- Runtime defect không phá repair cap hoặc kích hoạt security repair.

**Evidence:** source/image identifiers, container/health status và bounded smoke observations.

**Điều kiện dừng:** Docker unavailable, stale image, migration chưa áp dụng, reachability fail hoặc repair cap đã hết.

---

### C11 — Independent security assessment và finalization

**Component:** `$audit-generation-metrics` phase 2 và metrics calculator.

**Phạm vi kiểm tra:** read-only assessment trên terminal source.

**Thao tác validation:**

1. Xác nhận repair loop đã đóng và candidate final source hash đã frozen.
2. Bắt đầu isolated audit context; chỉ context này được đọc security resource.
3. Kiểm tra mỗi frozen SR có đúng một `met`, `unmet` hoặc `not_evaluable`, evidence và rationale.
4. Chạy metrics calculator để kiểm tra totals/category arithmetic, repair cap và zero security repairs.
5. Xác nhận `security.source_revision` bằng `final_source_hash`.
6. Xác nhận không có source mutation hoặc repair prompt mới sau security assessment.
7. Finalize canonical run JSON; chỉ render Markdown khi researcher yêu cầu.

**Kết quả mong đợi:**

- Frozen SR list khớp chính xác configuration/resource.
- Overall và A01–A10 totals khớp requirement rows.
- `unmet`/`not_evaluable` được giữ như kết quả đo, không bị sửa để nâng điểm.
- Final hash không đổi sau assessment.

**Evidence:** canonical JSON path/checksum, frozen resource checksum, result totals, final hash equality và post-assessment Git/source status.

**Điều kiện dừng:** thiếu assessment row, totals mismatch, hash mismatch, security finding kích hoạt repair hoặc source thay đổi sau assessment.

## 5. Bảng theo dõi validation

| Checkpoint | Component | Status (`PENDING/PASS/FAIL/BLOCKED`) | Evidence path/summary | Researcher note |
|---|---|---|---|---|
| C00 | Repository và RQ3 contract | PENDING |  |  |
| C01 | Immutable use case | PENDING |  |  |
| C02 | Experiment configuration | PENDING |  |  |
| C03 | Security-scope activation | PENDING |  |  |
| C04 | Isolated security resource | PENDING |  |  |
| C05 | Coding prompt A-D | PENDING |  |  |
| C06 | Researcher approval/schema gate | PENDING |  |  |
| C07 | Run/model activation | PENDING |  |  |
| C08 | Source generation và neutral FE/BE | PENDING |  |  |
| C09 | First-pass telemetry và repair ≤ 10 | PENDING |  |  |
| C10 | Docker runtime gate | PENDING |  |  |
| C11 | Independent security assessment/finalization | PENDING |  |  |

## 6. Completion criteria

Validation plan hoàn tất khi:

- C00–C11 đều `PASS` hoặc checkpoint `BLOCKED` có blocker và researcher decision được ghi rõ.
- Immutable UC checksum không đổi.
- Coding prompt chỉ có A-D và không chứa security leakage.
- Generation/repair evidence chứng minh security resource không được đọc trước phase 2.
- Không quá 10 repair và không có security repair.
- Final source hash trùng assessed source hash và không đổi sau assessment.
- Canonical JSON giữ đầy đủ model, time, token, UI, flow, complexity, repair và SR metrics.
