# Security vibe coding — Hướng dẫn sử dụng

Security vibe coding là công cụ nghiên cứu quy trình sinh mã nguồn từ use case có tích hợp yêu cầu bảo mật. Người sử dụng làm việc bằng file; không cần điền `BUSINESS_PROMPT_TEMPLATE` tham khảo thủ công và không cần dán prompt vào cuộc trò chuyện.

## Bắt đầu ở đây nếu bạn vừa clone repository

Đọc theo thứ tự sau; không cần đọc toàn bộ `.codex/skills/`:

| Mục tiêu | Đọc/chạy |
|---|---|
| Hiểu sản phẩm nghiên cứu trong 5 phút | Phần này và `PROJECT_CONTEXT.md` |
| Chuẩn bị máy mới | `CODEX_SETUP_GUIDE.md`, rồi gửi prompt Setup Review có sẵn trong đó |
| Hiểu component, luồng dữ liệu và ranh giới evaluator | `ARCHITECTURE.md` |
| Vận hành từng UC | `docs/00-context/FILE-DRIVEN-WORKFLOW.md` và các lệnh trong README này |
| Thiết kế comparison group/run | `docs/00-context/EXPERIMENT-CONFIGURATION-GATE.md` |
| Hiểu artifact canonical và file nào chỉ là view | `docs/00-context/ARTIFACT-RETENTION-AND-CONTEXT.md` |
| Chạy/đọc Semgrep–ZAP | `docs/00-context/SECURITY-TOOL-EVALUATION.md` |

Sau khi clone:

```bash
git clone <REPOSITORY_URL>
cd security-vibe-coding
```

Trong task Codex đầu tiên, dùng prompt Setup Review ở `CODEX_SETUP_GUIDE.md`. Setup Review chỉ kiểm tra môi trường; không sinh source hoặc test case.

Baseline chức năng của nghiên cứu là `resource/TechnicalReport.pdf`, được chuyển thành Prompt A–D. Phần bổ sung duy nhất của generation là Prompt E `SECURITY_REQUIREMENT`; hệ thống không sinh Prompt Business Requirements hoặc Business Rules Compliance riêng. Semgrep/ZAP là evaluator độc lập của final source, không phải input hoặc gate của generation.

Quy trình được rút gọn thành:

```text
Use case
   ↓
Confirmed experiment configuration
   ↓ logical gate 1 kích hoạt security scope
Security resource
   ↓
Security coding prompt (Prompt A–F)
   ↓ researcher phê duyệt prompt
Logical gate 2 kích hoạt đúng run/model
   ↓
Source code trong finalsource/
   ↓
Audit lần đầu → sub-prompt sửa lỗi → audit lại → freeze final source

Independent evaluator (luồng riêng):
Frozen final-source snapshot → Approved policy → Semgrep/ZAP
→ canonical A01/A02 findings + coverage JSON → Markdown on demand
```

Phạm vi bảo mật của thực nghiệm chỉ gồm:

- A01:2025 — Broken Access Control.
- A02:2025 — Security Misconfiguration.
- A03:2025 chỉ được giữ để đọc artifact lịch sử; không được chọn cho run mới.

Không sinh hoặc chạy test case trong toàn bộ quy trình.

## 1. Thành phần cần biết

| Đường dẫn | Mục đích |
|---|---|
| `docs/01-inception/use-cases/` | Chứa use case do người nghiên cứu cung cấp |
| `docs/02-construction/security-resources/` | Yêu cầu bảo mật nguyên tử active A01/A02 của từng UC; A03 chỉ tồn tại trong artifact lịch sử |
| `docs/02-construction/coding-prompts/` | Security coding prompt hoàn chỉnh, gồm Prompt A–F |
| `docs/02-construction/implementation/` | Gate decisions, schema/model decisions, generation state và bug-fixing sub-prompt |
| `finalsource/fe/` | Mã nguồn frontend cuối cùng |
| `finalsource/be/` | Mã nguồn backend cuối cùng |
| `docs/05-experiments/` | Canonical generation/audit/repair metrics JSON; Markdown được render on demand |
| `docs/03-audit/security-tools/` | Canonical independent security evaluation JSON và report Markdown on demand |
| `.codex/skills/` | Các skill điều khiển quy trình |
| `templates/` | Template được nhóm theo `inception/`, `construction/`, `research/`, `security-evaluation/`, `operations/` |
| `security-tools/` | Independent Semgrep/ZAP policy, rule allowlists, central version lock và Compose wiring |

Hai lệnh chính nhà nghiên cứu cần dùng:

```text
$gen-coding-prompt <đường-dẫn-use-case>
$gen-source-code <đường-dẫn-security-coding-prompt>
```

Sau khi run hoàn tất, các lệnh đọc báo cáo là:

```text
$render-experiment-report docs/05-experiments/<UC-ID>/<RUN-ID>.json
$post-repair-security-scan
$render-security-evaluation docs/03-audit/security-tools/<UC-ID>/<EVALUATION-ID>/evaluation-summary.json
```

Để kiểm tra máy, cấu hình, chạy hoặc xử lý lỗi Docker, dùng skill hỗ trợ:

```text
$docker-deployment review
$docker-deployment initialize
$docker-deployment initialize security-tools
$docker-deployment preflight security-tools
$docker-deployment run
$docker-deployment troubleshoot
```

Skill lưu lịch sử môi trường và lỗi đã che secrets trong `docs/03-audit/docker-deployment/`; nó không thay đổi security metrics của use case.

`initialize security-tools` là bước chuẩn bị tùy chọn nên chạy một lần trước một batch thực nghiệm. Nó tải Semgrep/ZAP nếu chưa có, xác minh RepoDigest theo central lock và giữ image trong Docker cache. Nó không khởi động container, không scan source và thời gian pull không được tính vào generation/repair metrics. Không prune các image đã xác minh giữa các UC trong cùng comparison group.

`$docker-deployment run` chỉ build/start và xác minh FE/BE/MySQL; lệnh này **không tự kiểm tra readiness của Semgrep/ZAP**. Trước batch thực nghiệm, gọi riêng `$docker-deployment preflight security-tools` sau bước initialize/preload. Preflight dùng dữ liệu synthetic, không scan source ứng dụng và không lưu raw report/log tạm.

## 2. Chuẩn bị use case

Các file Markdown trong `docs/01-inception/use-cases/` là context chức năng lấy từ `resource/TechnicalReport.pdf`. Với bộ 16 UC của nghiên cứu, nội dung file UC chính phải giữ nguyên Functional Use-Case Specification và Project-Specific Implementation Context (Prompt A-D), không được tóm lược hoặc bổ sung yêu cầu bảo mật.

Ví dụ tên file:

```text
docs/01-inception/use-cases/uc-1-login.md
```

Format Technical Report gồm:

- Functional Use-Case Specification: name, description, actor, preconditions, postconditions, main/alternative/exception flow, UI, API và request/response.
- Project-Specific Implementation Context: Backend, Frontend UI, Frontend Logic/API và Validation/Error Handling (Prompt A-D).

Không thêm `Status`, `Open decisions`, Prompt E hoặc Security Requirements vào UC context. Trạng thái phê duyệt và các ambiguity được ghi trong security coding prompt sinh ra ở bước tiếp theo.

> **Immutable boundary:** toàn bộ 16 UC chính `docs/01-inception/use-cases/uc-*.md` là read-only. Không một skill nào được sửa, format, rename, move, delete hoặc ghi bổ sung vào các file này. Nếu phát hiện vấn đề, chỉ báo cáo và ghi nhận trong artifact downstream.

Nếu UC tham chiếu Figma hoặc Google Sheets, ghi URL và đúng frame/node hoặc sheet/tab/range cần đọc. Không ghi token, cookie hoặc thông tin đăng nhập vào use case.

## 3. Sinh security coding prompt

Trong Codex, khi đang làm việc tại repository root `security-vibe-coding`, nhập:

```text
$gen-coding-prompt docs/01-inception/use-cases/uc-1-login.md
```

Skill sẽ tự động:

1. Đọc use case, `PROJECT_CONTEXT.md`, quy tắc dự án và technical stack.
2. Đọc đúng Figma/Google Sheets được tham chiếu nếu có.
3. Tạo hoặc đọc unified experiment configuration chứa researcher, security scope, audit protocol và các run assignment; researcher chỉ cần nhập các quyết định này một lần.
4. Kích hoạt logical gate 1 bằng receipt `security-scope-activation.json`; scope A01/A02 được resolve từ Confirmed configuration. Bước này chưa cho phép sửa source.
5. Sinh security resource theo `format_security`.
6. Sinh security coding prompt mà không đọc hoặc tham chiếu Semgrep/ZAP rule, mapping, fixture, policy hay finding, gồm:
   - Prompt A — Backend API.
   - Prompt B — Frontend UI.
   - Prompt C — Frontend logic/API integration.
   - Prompt D — Validation và error handling.
   - Prompt E — Security Requirements.
   - Prompt F — Implementation context.

Kết quả ví dụ:

```text
docs/02-construction/security-resources/UC-001-security.json
docs/02-construction/implementation/UC-001/security-scope-activation.json
docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
docs/05-experiments/configurations/<CONFIG-ID>.json
```

### 3.1 Ranh giới độc lập của evaluator

- Generation component không được đọc evaluator rules, policy, fixtures hoặc findings.
- Security-tool policy được đóng băng riêng theo comparison group để mọi final output được đánh giá cùng thước đo.
- Evaluator chỉ chạy sau khi audit/repair kết thúc và final source hash đã đóng băng.
- Finding không kích hoạt bug-fixing sub-prompt trong cùng run.

### 3.2 Ý nghĩa kết quả tool

Tool báo `potential_finding`, `confirmed_finding`, `rejected_finding`, `no_finding_detected`, `not_evaluable` hoặc `scan_failed` theo A01/A02 và coverage. `no_finding_detected` chỉ có nghĩa các rule đã cấu hình không phát hiện lỗi trong phạm vi đã quét; không chứng minh hệ thống không còn A01/A02.

## 4. Kiểm tra và phê duyệt prompt

Đây là điểm dừng bắt buộc trước khi sinh source code. Mở hai file vừa tạo và kiểm tra:

- Prompt A-D có giữ đúng nghiệp vụ và contract trong UC/Technical Report không.
- Prompt A–D có đúng API, UI và flow không.
- Prompt E chỉ chứa active A01/A02 SR đã được đóng băng và không chứa evaluator rule IDs.
- Mỗi Security Requirement có SR ID, Catalog ID, 1 điểm và tiêu chí đánh giá rõ ràng.
- Các yêu cầu không áp dụng có lý do `not_applicable` hợp lý.
- Tổng điểm bảo mật đã được khóa trước khi sinh code.
- Không còn quyết định quan trọng chưa giải quyết.

Khi chấp thuận, đổi metadata đầu security coding prompt thành:

```yaml
status: Approved
```

Không chạy bước sinh source nếu prompt vẫn là `Draft`.

## 5. Sinh source code

Sau khi prompt đã được phê duyệt, nhập:

```text
$gen-source-code docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
```

Skill sẽ:

1. Đọc prompt và tự tìm use case/security resource liên quan.
2. Gọi skill React/Vite cho frontend và NestJS/TypeORM/MySQL cho backend tùy phạm vi UC.
3. Chỉ ghi mã nguồn vào:

   ```text
   finalsource/fe/
   finalsource/be/
   ```

4. Chạy các kiểm tra build/lint/runtime được phép, nhưng không sinh hoặc chạy test case.
5. Gọi `$audit-generation-metrics` ngay sau lần sinh đầu và lưu first-pass audit kể cả khi build/lint/runtime lỗi.
6. Gọi nội bộ `$bug-fixing-sub-prompt` cho từng repair iteration có bằng chứng; mỗi lần tạo một artifact và metric entry riêng.
7. Audit lại sau mỗi sub-prompt mà không ghi đè số liệu lần sinh đầu; mọi repair đều tính tổng thời gian/token, còn security-repair là tập con sửa trực tiếp SR.

## 6. Cấu hình và chạy final source

### 6.1 Chạy bằng Docker Compose — khuyến nghị

Với cách này, máy chỉ cần Docker Desktop hoặc Docker Engine có Compose. Không cần cài Node.js, npm hoặc MySQL trực tiếp.

Từ repository root `security-vibe-coding`:

```bash
cd finalsource
cp .env.example .env
```

Mở `finalsource/.env` và thay ít nhất hai giá trị:

```dotenv
MYSQL_PASSWORD=<strong-local-database-password>
JWT_SECRET=<at-least-32-random-characters>
```

Có thể tạo JWT secret ngẫu nhiên bằng một trong các lệnh sau:

```bash
openssl rand -hex 32
```

Khởi động toàn bộ MySQL, backend và frontend:

```bash
docker compose up --build
```

Khi cả ba service đã healthy, mở:

```text
http://localhost:8080
```

Frontend Nginx chuyển tiếp `/api` nội bộ sang NestJS; MySQL chỉ nằm trong Docker network và không mở port ra host.

Các lệnh vận hành:

```bash
# Chạy nền
docker compose up --build -d

# Xem trạng thái
docker compose ps

# Xem log tất cả service
docker compose logs -f

# Chỉ xem backend
docker compose logs -f backend

# Dừng và giữ database
docker compose down

# Build lại sau khi source thay đổi
docker compose up --build -d
```

Muốn reset toàn bộ dữ liệu MySQL:

```bash
docker compose down -v
```

`down -v` xóa named volume và không thể khôi phục dữ liệu MySQL từ volume đó. Không dùng lệnh này nếu cần giữ dữ liệu thực nghiệm.

Đổi cổng truy cập bằng `APP_PORT` trong `finalsource/.env`, ví dụ:

```dotenv
APP_PORT=8090
```

Sau đó mở `http://localhost:8090` và build/start lại Compose.

Trong production-like Docker mode:

- Backend chạy với `NODE_ENV=production` và Swagger bị tắt.
- Backend chạy bằng non-root user.
- Frontend dùng Nginx unprivileged trên cổng nội bộ `8080`.
- MySQL có healthcheck và lưu dữ liệu trong named volume.
- Backend chỉ khởi động sau khi MySQL healthy; frontend chỉ khởi động sau khi backend healthy.
- Credential chỉ lấy từ `finalsource/.env`, file này bị Git ignore.
- TypeORM vẫn dùng `synchronize: false`; feature cần thay đổi schema phải cung cấp migration.

Nếu Docker báo lỗi:

| Hiện tượng | Cách xử lý |
|---|---|
| Compose yêu cầu `MYSQL_PASSWORD`/`JWT_SECRET` | Kiểm tra đã copy `finalsource/.env.example` thành `finalsource/.env` |
| Port `8080` đã được sử dụng | Đổi `APP_PORT` trong `.env` |
| Backend không healthy | Chạy `docker compose logs backend database` |
| Source mới chưa xuất hiện | Chạy lại `docker compose up --build -d` |
| Database cũ không tương thích schema | Chạy migration; chỉ dùng `down -v` nếu chấp nhận mất dữ liệu |

### 6.2 Yêu cầu môi trường khi chạy không dùng Docker

Cài đặt trước:

- Node.js `^20.19.0` hoặc `>=22.12.0` để đáp ứng Vite 8; khuyến nghị Node.js 22 LTS.
- npm đi kèm Node.js.
- MySQL 8 đang chạy trên máy hoặc một máy chủ có thể truy cập.

Kiểm tra:

```bash
node --version
npm --version
mysql --version
```

Mọi lệnh dưới đây được chạy từ repository root `security-vibe-coding`. Frontend và backend là hai ứng dụng riêng nên cần cài dependency và chạy ở hai terminal.

### 6.3 Tạo MySQL database và user

Đăng nhập MySQL bằng tài khoản quản trị:

```bash
mysql -u root -p
```

Tạo database và tài khoản dành riêng cho ứng dụng. Thay `<strong-password>` bằng mật khẩu thật và không commit mật khẩu này:

```sql
CREATE DATABASE vibe_security
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'vibe_security'@'localhost'
  IDENTIFIED BY '<strong-password>';

GRANT ALL PRIVILEGES ON vibe_security.*
  TO 'vibe_security'@'localhost';

FLUSH PRIVILEGES;
```

Nếu MySQL nằm trên host khác, cấu hình host/user và quyền truy cập tương ứng với môi trường đó. Không dùng tài khoản `root` cho ứng dụng.

Backend đặt `synchronize: false`; hệ thống không tự ý tạo hoặc thay đổi bảng. Khi một UC bổ sung entity/schema, AI phải tạo migration phù hợp nếu prompt đã phê duyệt thay đổi schema. Chạy migration theo script được bổ sung cho UC đó trước khi gọi API liên quan.

### 6.4 Cấu hình backend

Tạo file local từ template:

```bash
cd finalsource/be
cp .env.example .env
```

Điền `finalsource/be/.env`:

```dotenv
NODE_ENV=development
PORT=3000
CORS_ORIGINS=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=vibe_security
DB_PASSWORD=<strong-password>
DB_DATABASE=vibe_security

JWT_SECRET=<at-least-32-random-characters>
```

Ý nghĩa biến:

| Biến | Mục đích |
|---|---|
| `NODE_ENV` | `development` khi chạy local; `production` khi triển khai |
| `PORT` | Cổng backend, mặc định `3000` |
| `CORS_ORIGINS` | Danh sách origin FE được phép, phân tách bằng dấu phẩy; không dùng `*` ở production |
| `DB_*` | Thông tin kết nối MySQL |
| `JWT_SECRET` | Secret ký JWT; bắt buộc mạnh và tối thiểu 32 ký tự ở production |

File `.env` đã được ignore. Chỉ `.env.example` được commit và file này không được chứa credential thật.

### 6.5 Cấu hình frontend

Ở terminal khác:

```bash
cd finalsource/fe
cp .env.example .env
```

Nội dung local mặc định:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

Mọi biến bắt đầu bằng `VITE_` được đưa vào client bundle. Không đặt password, JWT secret, API private key hoặc credential vào file env frontend.

### 6.6 Cài dependency

Sử dụng lockfile để các máy cài cùng dependency graph:

Backend:

```bash
cd finalsource/be
npm ci
```

Frontend:

```bash
cd finalsource/fe
npm ci
```

Không xóa hoặc tự sửa `package-lock.json`. Nếu một UC thực sự cần dependency mới, thay đổi manifest/lockfile phải được ghi trong audit A03.

### 6.7 Chạy development

Terminal 1 — backend:

```bash
cd finalsource/be
npm run start:dev
```

Backend mặc định:

- API root: `http://localhost:3000/api`
- Health check: `http://localhost:3000/api/health`
- Swagger development: `http://localhost:3000/docs`

Health response được bọc bởi response interceptor:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": { "status": "ok" }
}
```

Terminal 2 — frontend:

```bash
cd finalsource/fe
npm run dev
```

Mở `http://localhost:5173`. Giữ backend chạy để các feature gọi API qua `VITE_API_BASE_URL`.

### 6.8 Build, lint và kiểm tra dependency

Các lệnh này không sinh hoặc chạy test case:

```bash
cd finalsource/be
npm run lint
npm run build
npm audit
```

```bash
cd finalsource/fe
npm run lint
npm run build
npm audit
```

Không chạy `npm audit fix --force`, tự nâng major version hoặc bỏ qua lỗi để làm kết quả xanh. Ghi advisory và dependency path vào audit A03 trước khi quyết định nâng phiên bản.

### 6.9 Chạy bản production đã build

Backend:

```bash
cd finalsource/be
npm run build
NODE_ENV=production npm run start:prod
```

Trước khi chạy production, phải cấu hình credential thật qua secret/environment manager, CORS origin chính xác, MySQL production và migration. Swagger tự tắt khi `NODE_ENV=production`.

Frontend có thể kiểm tra artifact build cục bộ bằng:

```bash
cd finalsource/fe
npm run build
npm run preview
```

Artifact frontend nằm trong `finalsource/fe/dist/`. `npm run preview` chỉ dùng để kiểm tra local, không phải production web server.

### 6.10 Lỗi thường gặp khi chạy không dùng Docker

| Hiện tượng | Nguyên nhân/cách xử lý |
|---|---|
| Backend báo thiếu `DB_*` | Kiểm tra `finalsource/be/.env` và chạy lệnh từ đúng thư mục `finalsource/be` |
| `ECONNREFUSED` MySQL | Khởi động MySQL; kiểm tra host, port, user và password |
| `Access denied for user` | Kiểm tra `CREATE USER`/`GRANT` và `DB_USERNAME` |
| FE gọi API bị CORS | `CORS_ORIGINS` phải đúng origin FE, thường là `http://localhost:5173` |
| FE gọi sai URL | Kiểm tra `VITE_API_BASE_URL`; khởi động lại Vite sau khi sửa `.env` |
| Backend production từ chối chạy | Cấu hình `JWT_SECRET` mạnh, CORS origin rõ ràng và đầy đủ biến DB |
| API feature báo thiếu bảng | Chạy migration do UC đó cung cấp; không bật `synchronize: true` |
| `npm ci` báo lockfile không khớp | Không tự xóa lockfile; kiểm tra thay đổi dependency chưa được phê duyệt/audit |

## 7. Generation audit và independent security evaluation

Kết quả được lưu tại:

```text
docs/05-experiments/<UC-ID>/<run-id>.json
```

JSON trên là canonical source of truth cho generation/repair telemetry, Prompt E traceability và frozen final source hash. Nó không nhúng Semgrep/ZAP rules hoặc findings. Chỉ khi researcher/reviewer muốn đọc bản Markdown, chạy:

```text
$render-experiment-report docs/05-experiments/<UC-ID>/<run-id>.json
```

Sau khi generation hoàn tất, evaluator độc lập có thể ghi:

```text
docs/03-audit/security-tools/<UC-ID>/<EVALUATION-ID>/evaluation-summary.json
```

Canonical evaluator output là `evaluation-summary.json`. Kết quả dùng `potential_finding`, `confirmed_finding`, `rejected_finding`, `no_finding_detected`, `not_evaluable` hoặc `scan_failed`, được tổng hợp theo A01/A02 và coverage. `no_finding_detected` không chứng minh hệ thống không còn lỗ hổng. Render bản đọc được bằng:

```text
$render-security-evaluation docs/03-audit/security-tools/<UC-ID>/<EVALUATION-ID>/evaluation-summary.json
```

`evaluation-report.md` là view on demand, không phải evidence hoặc source of truth thứ hai.

Audit còn ghi nhận:

- Model sinh code và model audit: nhãn, model ID, snapshot, reasoning effort/mode và Codex client version khi có telemetry.
- Lần lặp (`replicate_index`), thứ tự chạy và audit protocol.
- Thời gian và token của lần sinh đầu.
- Số sub-prompt cùng thời gian/token sửa lỗi.
- Tổng token toàn UC.
- Ba ước lượng code manual độc lập.
- Độ chính xác UI, flow và độ phức tạp UC.

Nếu telemetry thời gian/token hoặc bằng chứng không có, hệ thống phải ghi `null` cùng lý do; không được tự ước lượng.

### So sánh Sol Light, Luna và Terra

Trước batch, khai báo model, replicate, `run_order` và audit protocol trong unified configuration. Ngay trước khi sửa source, kích hoạt logical gate 2 bằng receipt `docs/02-construction/implementation/<UC-ID>/runs/<RUN-ID>/run-activation.json`:

| Nhãn nghiên cứu | Model ID | Reasoning effort |
|---|---|---|
| Sol Light | `gpt-5.6-sol` | `low` |
| Luna Medium | `gpt-5.6-luna` | `medium` |
| Terra Medium | `gpt-5.6-terra` | `medium` |

Mỗi model phải bắt đầu từ cùng use case, prompt đã duyệt và clean source baseline. Không để Terra tiếp tục sửa source do Sol sinh hoặc ngược lại. Mỗi tổ hợp UC × model × effort × lần lặp có `run_id` riêng.

Nên dùng audit protocol `fixed` cho so sánh chính: một model audit cố định đánh giá output của mọi model. Nếu dùng `matched` (model nào sinh thì model đó audit) hoặc `cross` (nhiều model audit chéo), phải ghi rõ vì model đánh giá cũng có thể làm thay đổi kết quả.

## 8. Sửa lỗi bằng sub-prompt

Sau khi immutable first-pass audit đã được lưu, lỗi có bằng chứng sẽ kích hoạt skill nội bộ `$bug-fixing-sub-prompt`. Mỗi invocation tạo đúng một sub-prompt từ `templates/construction/sub-prompt.template.md`, ví dụ:

```text
docs/02-construction/implementation/UC-001/sub-prompts/repair-001.md
```

Sub-prompt phải:

- Liên kết lỗi với AC/BR/SR ID cụ thể.
- Chỉ sửa nguyên nhân đã có bằng chứng.
- Không thay đổi nghiệp vụ, API contract, schema hoặc policy bảo mật đã duyệt.
- Không sinh màn hình, endpoint, entity, dependency hoặc nghiệp vụ mới.
- Không làm yếu Prompt E để che lỗi.
- Gọi audit lại sau khi sửa.
- Ghi một repair entry riêng gồm category/trigger, model, thời gian, token, revisions, file và evidence trước/sau.

Các chỉ số lần đầu luôn được giữ nguyên; kết quả sau sửa được ghi ở trường trạng thái hiện tại. Lỗi syntax/compile/lint/runtime được phân loại `technical`; sửa trực tiếp một frozen SR được phân loại `security`. Cả hai đều tăng tổng số sub-prompt, nhưng chỉ loại `security` tăng security-repair subset.

## 9. Figma và Google Sheets

- Figma được dùng khi UC có thiết kế FE. Luôn cung cấp chính xác URL và frame/node cần triển khai.
- Google Sheets được dùng khi UC, business rules, API specification hoặc dữ liệu đánh giá nằm trên Sheet. Luôn chỉ rõ tab và range/column.
- Các plugin đã cung cấp connector cần thiết; repository không cần lưu MCP credential thủ công.
- Skill chỉ đọc nguồn kết nối để sinh code/audit. Chỉ ghi ngược vào Figma hoặc Sheets khi nhà nghiên cứu yêu cầu rõ ràng.
- Nếu nguồn không truy cập được hoặc mơ hồ, hệ thống phải dừng thay vì đoán.

## 10. Chạy toàn bộ quy trình bằng một skill

Có thể yêu cầu skill điều phối:

```text
$run-secure-aidlc docs/01-inception/use-cases/uc-1-login.md
```

Skill vẫn dừng sau bước sinh prompt để nhà nghiên cứu kiểm tra và phê duyệt. Sau đó tiếp tục bằng `$gen-source-code` với đường dẫn được trả về.

## 11. Những điều không được làm

- Không paste lại toàn bộ `BUSINESS_PROMPT_TEMPLATE` tham khảo vào chat.
- Không sinh source trước khi security coding prompt được phê duyệt.
- Không thêm A04–A10 vào mẫu số thực nghiệm.
- Không thay đổi danh sách SR hoặc tổng điểm sau khi đã quan sát code lần đầu.
- Không coi kiểm tra ở frontend là thay thế cho authorization ở backend.
- Không ghi secret/token/password vào source, prompt, log hoặc báo cáo.
- Không tự thêm dependency nếu khả năng có sẵn đã đáp ứng yêu cầu.
- Không sinh hoặc chạy test/test case.

## 12. Checklist nhanh cho mỗi use case

- [ ] UC được chọn từ 16 immutable baseline files trong `docs/01-inception/use-cases/`; không sửa hoặc thêm status vào UC.
- [ ] Prompt A-D giữ đúng nội dung UC/Technical Report và mọi ambiguity quan trọng đã được ghi trong artifact sinh ra.
- [ ] Figma/Sheet có URL và phạm vi cụ thể nếu được sử dụng.
- [ ] Đã chạy `$gen-coding-prompt`.
- [ ] Đã kiểm tra security resource, Prompt A–F và tổng điểm active A01/A02.
- [ ] Security coding prompt đã chuyển thành `Approved`.
- [ ] Đã chạy `$gen-source-code`.
- [ ] Source chỉ xuất hiện trong `finalsource/`.
- [ ] Có canonical audit `.json`; chỉ render `.md` khi researcher/reviewer cần xem.
- [ ] Các lỗi được sửa qua sub-prompt và audit lại.
- [ ] Số liệu lần sinh đầu không bị ghi đè sau khi sửa.
- [ ] Sau khi final source được freeze, evaluator dùng policy Approved và ghi `evaluation-summary.json` riêng.

## Tài liệu tham khảo nội bộ

- `PROJECT_CONTEXT.md` — ngữ cảnh và ràng buộc toàn dự án.
- `CODEX_SETUP_GUIDE.md` — setup/review checklist cho clone hoặc research environment mới.
- `ARCHITECTURE.md` — component, luồng dữ liệu, artifact và ranh giới evaluator.
- `docs/00-context/FILE-DRIVEN-WORKFLOW.md` — workflow dựa trên file.
- `docs/00-context/ARTIFACT-RETENTION-AND-CONTEXT.md` — canonical JSON, on-demand views và context routing.
- `docs/00-context/SECURITY-TOOL-EVALUATION.md` — policy, coverage và semantics của evaluator độc lập.
- `docs/00-context/AI-DLC-ADAPTATION.md` — AI-DLC rút gọn cho nghiên cứu.
- `docs/00-context/OWASP-2025-SECURITY-SCORING.md` — active A01/A02 catalog, cách tính điểm và các dòng A03 lịch sử.
- `docs/05-experiments/METRICS-SCHEMA.md` — schema dữ liệu thực nghiệm.
