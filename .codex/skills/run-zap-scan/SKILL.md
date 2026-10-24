---
name: run-zap-scan
description: Vận hành MCP ZAP và các runner assessment cho product đã được researcher cho phép; discovery, quét FE/BE, triage alert và bàn giao phạm vi kiểm thử. Dùng khi researcher yêu cầu Run ZAP Scan hoặc quét bằng MCP ZAP; quy trình ZAP Desktop dùng skill riêng.
---

# Run ZAP Scan

Repo chứa **scanner** ở `mcp-zap-server/` và **bộ runner dùng chung** ở `zap-product-assessment/`. Product cần kiểm thử là input độc lập: nó có thể ở checkout này, một checkout khác hoặc một deployment được chỉ định. Không suy product là `finalsource/`, không lấy tên repo làm scope hay quyền quét. Xác định repo root từ vị trí `SKILL.md` (`../../../`); mọi đường dẫn bên dưới tính từ repo root. Các reference cũ ghi nhận checkpoint dev để giải thích giới hạn kỹ thuật, không phải qualification hay evidence của lần chạy mới.

Không tự viết runner riêng cho mỗi product. Trước hết dùng entry chung và recipe có trong `zap-product-assessment/src/zap_assessment/recipes/`. Recipe chỉ là mapping source/fixture/identity/oracle; với product chưa tương thích, thêm adapter tối thiểu và kiểm chứng trước execution. Recipe hiện có, source candidate hay test synthetic không cấp quyền chạy hoặc chứng nhận product mới.

## Chuẩn bị

1. Đọc `AGENTS.md` của nơi chứa product và yêu cầu researcher; xác định product path, mục tiêu, environment, scope, tác động được phép và quyền dùng actor. Source-only cho phép discovery, chưa cho phép gửi traffic. Xác minh deployment, HTTP(S) origin, binding và actor trước execution. Đọc [scope/completion](references/assessment-scope-and-completion.md), [discovery](references/product-discovery.md) và [origin](references/discovery-origin-selection.md).
2. Kiểm tra Docker/Compose, disk/RAM và runtime đang chạy theo [resource preflight](references/resource-preflight.md). Scanner Compose độc lập dùng `mcp-zap-server/`; từ đó `bin/bootstrap-local.sh` tạo `.env` private. Để dùng source trong repo, chạy `docker compose --env-file .env -f docker-compose.yml -f docker-compose.dev.yml up -d --build zap mcp-server`, sau đó `bin/self-serve-doctor.sh`. Build JAR trên host cần JDK 25. Không dùng `--force` để sửa lỗi, không start demo target nếu không cần control và không động vào deployment product ngoài scope.
3. Runner dùng scanner cô lập theo image pin ở `zap-product-assessment/profiles/runtime-baseline.json` hoặc JAR/selection pin của từng entry; runner **không tự dùng** stack Compose ở bước 2. Build boundary helper từ `zap-product-assessment/` bằng `docker build -f scripts/Dockerfile.boundary -t zap-assessment-boundary:local .`; xác minh pinned ZAP/MCP/Python images và binding. Image pin là baseline của dev, không tự chứng nhận trên máy mới. Re-qualify capability/admission của track được chọn trước traffic; nếu cần code scanner mới, build/pin image riêng theo contract của entry và ghi provenance, không âm thầm thay digest.
4. Tạo Python 3.13 venv trong `zap-product-assessment/.venv` hoặc ngoài Git, cài `pip install -r requirements.lock` rồi `pip install -e .` từ assessment root. Đọc `--help`, schema trong `schemas/` và [runbook](../../../zap-product-assessment/docs/operator-quickstart.md) trước khi lập plan. Không commit `.env`, credentials, reports, `runs/`, workspace hoặc evidence.

## Chọn runner

- Backend chung: `zap-product-assessment/scripts/product_assessment.py` cho `be-anonymous`, `be-authenticated`, `bola-ownership`. Luồng là `discover` → `materialize` → `status/templates` → `plan` → `prepare`/`import-actor` hoặc `business-fixtures` khi cần → `run` → `handoff`. Các bước đầu chỉ đọc/source; execution cần authority, selection, workload, binding và fixture đúng scope. Đọc [multi-product backend](references/multi-product-backend.md) và registry recipe ở `zap-product-assessment/src/zap_assessment/recipes/`.
- Frontend: `scripts/product_assessment.py fe-anonymous ...` hoặc `fe-authenticated ...` (cũng có entry `scripts/fe_anonymous_research.py` và `scripts/fe_authenticated_research.py`). Dùng discovery UI và browser/network oracle thật; không lấy API crawl thay UI action.
- Các entry `scripts/be_anonymous_research.py`, `scripts/be_authenticated_research.py`, `scripts/bola_research.py` là contract nghiên cứu riêng, chủ yếu cho adapter/binding tương ứng. Chỉ dùng khi precondition của chúng khớp product; không dùng legacy finalsource làm fallback cho product mới. BOLA direct-client giữ nguồn riêng, không đổi tên thành ZAP alert hay coi là native authenticated DAST.

Đọc reference của track đã chọn: [BE anonymous](references/be-anonymous-research.md), [BE authenticated](references/be-authenticated-research.md), [FE anonymous](references/fe-anonymous-research.md), [FE authenticated](references/fe-authenticated-research.md), [BOLA](references/bola-research.md). Chọn kỹ thuật theo [capability](references/auth-capability-discovery.md) và [product extension](references/product-extension-planning.md); thiếu capability/fixture chặn case đó và giữ gap, không mở rộng quyền hay đổi executor ngầm.

Lập inventory nghiệp vụ/route từ product rồi phân bổ lượt có giới hạn theo capability và quyền. Với auth, xác minh actor và session thực tế; browser auth không mặc nhiên có active scan. Theo dõi crawl/attack đến terminal, passive backlog, request/response và report JSON đọc lại đầy đủ. Import schema, request mẫu, health check hoặc số alert bằng 0 không chứng minh đã quét đủ. Khi lỗi cục bộ chặn lượt đã giao, [chẩn đoán và sửa tối thiểu](references/local-remediation-and-continuation.md), kiểm chứng rồi tiếp tục; không bỏ gate hoặc replay mutation có outcome chưa rõ. Dùng [stop/recovery](references/retention-stop-and-recovery.md) khi outcome chưa rõ.

## Bàn giao

Lưu ngoài Git một folder local ổn định cho cùng product: `ALERTS.json` (nhóm/instances, native severity/confidence, nguồn và nhận định), `RUN.json` (binding, track, method/route/kỹ thuật đã kiểm, coverage và gap/blocker), `evidence/` (report và bằng chứng cần review). Giữ raw bundle từng lượt riêng, không ghi đè hoặc xuất credential. Theo [handoff](references/product-assessment-handoff.md) và [triage](references/alert-triage.md), trả lời tiếng Việt ngắn với alert theo severity, phần đã/chưa kiểm và link local; không suy zero alert thành an toàn hoặc viết reviewer approval.

Yêu cầu hẹp như status, stop, build hoặc audit chỉ thực hiện đúng phần đó. Scanner/product/runner dùng chung Git repo nhưng assessment artifacts luôn ở workspace private ngoài Git.
