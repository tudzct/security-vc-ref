# FE authenticated research

> Ghi chú: các checkpoint, số liệu và bằng chứng trên máy dev trong tài liệu này là lịch sử; phải xác minh lại trên product và runtime được chọn.


Profile `fe-authenticated-research/1.0` cần user chọn rõ và chấp nhận native raw có thể chứa credentials/token/PII, chỉ local private. Strict zero-secret và bốn tracks cũ giữ nguyên gates/verdict. JSON-bearer experimental chỉ trong owned deployment; shared scanner không đổi.

Đọc [runbook executable](../../../../zap-product-assessment/docs/fe-authenticated-research.md) và trạng thái hiện hành (historical dev artifact, not bundled) trước execution. Có code/help không nghĩa đã qualified. Common entry là `product_assessment.py fe-authenticated`; dedicated entry `fe_authenticated_research.py` có discover/status/plan/run/verify/handoff/controls. Từ assessment dùng `PYTHONPATH=src .venv/bin/python`; credentials chỉ trong private actor file, không trong args.

FE E2E bắt buộc browser thật (headless đủ): UI login, click/submit/reload và UI+network+post-state. API setup/readback và crawler chỉ bổ trợ. Browser/native slot và epoch riêng; cả hai phải được đối chiếu independent principal/role/origin, không lấy token/200/login label làm proof. Native login phải có browser continuity readback. Browser-auth chỉ Client Spider; native active dùng validated JSON-bearer/form theo root allowedKinds, không nới queue/origin/validation gates. Form-cookie/SSO/MFA/multi-origin chỉ công bố sau proof riêng.

Kế thừa evidence2/broker2/independent2: canonical HTTPS/Host/SNI, CA+hostname+fingerprint, owned trust/egress, durable intent trước send, unknown mutation/start không replay, stop/terminal/passive/raw full-report readback. Authenticated policy riêng không đổi anonymous thành allowAuth. Bootstrap credential chỉ đến từ admitted wire, protected probe kiểm actor trước protected dispatch; wrong actor/stale credential/auth loss latches nhánh phụ thuộc.

Recipe product explicit và reviewed generic dùng cùng finite actions/predicates. Route/storage/selector/identity pointer/SQL thuộc recipe/fixtures; core không biết product. Source-only discovery không là portability. Runtime second app, negative semantic mutants và failure controls phải truy được evidence. Giữ mọi nghiệp vụ trong trách nhiệm; thiếu prerequisite chỉ chặn branch phụ thuộc. Không bỏ populated workflows vì fixtures khó. DB chỉ prerequisite đã cấp quyền sau backend→DB/schema/FK binding, exact tables/columns/row budgets và ledger; không thay UI mutation bằng DB DML.

Native query/body cần baseline hợp lệ, sibling/reference cố định, changed payload tới đúng app/actor qua TLS, native attribution và UI/persistence readback. Rule enabled/header/401/unchanged request không là delivery. SQL/XSS reflection/DOM execution có depth riêng. Browser observations không tự thành native ZAP alert.

Calibrate thật browser/TLS/auth, giữ reserve và tuần tự hóa workload. Khi thiếu tài nguyên, chẩn đoán và cleanup exact disposable resources có ownership/reference/before-after logs rồi tiếp tục; không broad prune/down-v/xóa Docker.raw/DB/evidence hoặc hạ threshold. Lifecycle injected control không là natural expiry; logout storage không chứng minh server revoke.

Bàn giao theo [hợp đồng tối thiểu](product-assessment-handoff.md#3-bộ-bàn-giao-bắt-buộc): một `ALERTS.json`, `RUN.json` tổng hợp và `evidence/` (có thể chia `fe-authenticated/`). Tái dùng phạm vi/coverage, checks, pins, report EOF/hash, raw private refs và cleanup/retention/lineage; chỉ thêm reproduction khi có cơ sở/cần để kiểm alert. Folder track và alerts/report do lệnh handoff đang sinh là nguồn sẵn có, không bắt tạo thêm bản sao. Chọn một full run làm alert lineage; B/interruption không cộng trùng. Phân biệt implementation, qualification và product assessment. Chưa đủ controls + same-pin fresh A/B + interrupted product acceptance thì không gọi nghiệm thu feature hoàn tất. Reviewer approval null nếu chưa có review thật.
