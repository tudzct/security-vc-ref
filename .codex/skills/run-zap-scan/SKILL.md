---
name: run-zap-scan
description: Vận hành MCP ZAP và các runner assessment cho product đã được researcher cho phép; discovery, quét FE/BE, triage alert và bàn giao phạm vi kiểm thử. Dùng khi researcher yêu cầu Run ZAP Scan hoặc quét bằng MCP ZAP; quy trình ZAP Desktop dùng skill riêng.
---

# Run ZAP Scan

Scanner source nằm ở `mcp-zap-server/`; runner dùng chung nằm ở `zap-product-assessment/`. Product ở `finalsource/` hoặc vị trí researcher chỉ định. Đây là ba thành phần khác nhau. Không cần viết một runner mới cho mỗi product: trước hết dùng các entry hiện có và recipe đã chứng minh tương thích. Product mới chưa có recipe cần bổ sung mapping/fixture/identity/oracle tối thiểu trong `zap-product-assessment/src/zap_assessment/recipes/`, kiểm chứng trên product đó rồi mới chạy. Không lấy một recipe khác làm bằng chứng tương thích.

## Chuẩn bị

1. Đọc `AGENTS.md`, xác nhận scope và quyền quét từ yêu cầu researcher. Đường dẫn source chỉ cho phép discovery; phải xác minh deployment, origin HTTP(S), binding và actor trước khi gửi traffic. Không suy ra URL production hay quyền mutation/active scan từ source.
2. Kiểm tra Docker Compose, tài nguyên và trạng thái scanner. Runtime product dùng Compose của product. `mcp-zap-server/` có source và Compose riêng để kết nối MCP thông thường; `bin/bootstrap-local.sh` tạo `.env` private, không dùng `--force` để repair. Khi cần chạy source hiện có, dùng `docker compose --env-file .env -f docker-compose.yml -f docker-compose.dev.yml up -d --build zap mcp-server` từ thư mục scanner, rồi kiểm tra bằng `bin/self-serve-doctor.sh`. Build JAR trên host cần JDK 25. Không start demo targets trừ khi cần control riêng. Không commit `.env`, key, token, report hay workspace.
3. Các runner assessment có thể tạo scanner cô lập với image pin ở `zap-product-assessment/profiles/runtime-baseline.json` hoặc yêu cầu JAR/selection pin riêng; chúng không tự dùng container của Compose nói trên. Xác minh image, JAR, source và runtime binding đúng contract từng runner trước khi chạy. Một source checkout hoặc build thành công không thay thế qualification/evidence của runtime.
4. Tạo Python 3.13 venv ngoài Git hoặc trong `zap-product-assessment/.venv`, rồi cài `pip install -r zap-product-assessment/requirements.lock` và `pip install -e zap-product-assessment`. Nếu môi trường đã có, tái dùng. Đọc `--help` của entry tương ứng và schema trong `zap-product-assessment/schemas/` trước khi tạo plan.

## Chọn runner

- Backend chung: `zap-product-assessment/scripts/product_assessment.py` cho `be-anonymous`, `be-authenticated`, `bola-ownership`. Luồng là `discover` → `materialize` → `status/templates` → `plan` → `prepare`/`import-actor` hoặc `business-fixtures` khi cần → `run` → `handoff`. Các bước đầu chỉ đọc/source; execution cần authority, selection, workload, binding và fixture đúng scope. Registry recipe hiện ở `zap-product-assessment/src/zap_assessment/recipes/`.
- Frontend: `scripts/product_assessment.py fe-anonymous ...` hoặc `fe-authenticated ...` (cũng có entry `scripts/fe_anonymous_research.py` và `scripts/fe_authenticated_research.py`). Dùng discovery UI và browser/network oracle thật; không lấy API crawl thay UI action.
- Các entry `scripts/be_anonymous_research.py`, `scripts/be_authenticated_research.py`, `scripts/bola_research.py` là contract nghiên cứu riêng, chủ yếu cho adapter/binding tương ứng. Chỉ dùng khi precondition của chúng khớp product; không dùng legacy finalsource làm fallback cho product mới. BOLA direct-client giữ nguồn riêng, không đổi tên thành ZAP alert hay coi là native authenticated DAST.

Lập inventory nghiệp vụ/route từ product rồi phân bổ lượt có giới hạn theo capability và quyền. Với auth, xác minh actor và session thực tế; browser auth không mặc nhiên có active scan. Theo dõi crawl/attack đến terminal, passive backlog, request/response và report JSON đọc lại đầy đủ. Import schema, request mẫu, health check hoặc số alert bằng 0 không chứng minh đã quét đủ. Khi lỗi cục bộ chặn lượt đã giao, chẩn đoán, sửa tối thiểu trong scanner/runner, kiểm chứng rồi tiếp tục; không bỏ gate hoặc replay mutation có outcome chưa rõ.

## Bàn giao

Lưu ngoài Git một folder local ổn định cho cùng product: `ALERTS.json` (nhóm/instances, native severity/confidence, nguồn và nhận định), `RUN.json` (binding, track, method/route/kỹ thuật đã kiểm, coverage và gap/blocker), `evidence/` (report và bằng chứng cần review). Giữ raw bundle từng lượt riêng, không ghi đè hoặc xuất credential. Trả lời tiếng Việt ngắn với alert theo severity, phần đã/chưa kiểm và link local; không suy zero alert thành an toàn hoặc viết reviewer approval.

Yêu cầu hẹp như status, stop, build hoặc audit chỉ thực hiện đúng phần đó. Scanner/product/runner dùng chung Git repo nhưng assessment artifacts luôn ở workspace private ngoài Git.
