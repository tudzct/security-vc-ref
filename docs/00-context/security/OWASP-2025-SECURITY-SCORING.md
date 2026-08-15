# OWASP Top 10:2025 security scoring scope

> **Researcher-facing projection:** This Markdown file exists for human review. AI generation, selection, validation and audit workflows must read `OWASP-2025-SECURITY-CATALOG.json` as the sole canonical catalog and must not parse this projection as SR input.

## Research boundary

New experiment runs evaluate only:

- `A01:2025` — Broken Access Control
- `A02:2025` — Security Misconfiguration

The canonical active catalog contains **48 atomic Security Evaluation Criteria (SEC): 22 for A01 and 26 for A02**. Each gate-selected SEC becomes at most one UC-specific SR and is worth exactly **1 point**. Applicability is recorded separately and must not be invented to force a criterion into a UC.

The complete normalized record, including ASVS verbatim text, explicit MUST DO/MUST NOT language, suggested evidence, PDF locations, source URLs and import provenance, is stored in [OWASP-2025-SECURITY-CATALOG.json](./OWASP-2025-SECURITY-CATALOG.json).

## Source provenance

- Connected source: [verified and normalized SR spreadsheet](https://docs.google.com/spreadsheets/d/1t2ysdrMk5VqWcMJJK-mP5_cDWG_QOnktjEeRaEQsQ3g/edit?gid=0#gid=0&range=6:53)
- Spreadsheet ID: `1t2ysdrMk5VqWcMJJK-mP5_cDWG_QOnktjEeRaEQsQ3g`
- Sheet: `Trang tính1` (`sheetId/gid: 0`)
- Imported range: `A5:Q53` (headers at row 5; SR data at rows 6–53)
- Retrieval time: `2026-08-15T22:48:28+07:00`
- Canonical identifier: `SEC ID`; the former legacy catalog ID is no longer required for new artifacts.

## Authoritative references

- [OWASP A01:2025 — Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)
- [OWASP A02:2025 — Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP ASVS 5.0.0 release](https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [NIST SP 800-190](https://csrc.nist.gov/pubs/sp/800/190/final)

## Field mapping

| Project field | Canonical Sheet field | Rule |
|---|---|---|
| SEC ID / Catalog ID | SEC ID | Use the SEC ID as the only canonical catalog identifier. |
| OWASP category | OWASP | Preserve `A01:2025` or `A02:2025`. |
| Security Requirement name | Tên điểm bảo mật | Use as the reusable criterion name; UC-specific SR wording may add context without changing meaning. |
| Vulnerability and applicability | Tên lỗ hổng + Khi nào áp dụng | Copy exact catalog values; do not derive UC-specific security prose. |
| Required condition / MUST DO | Điều kiện đạt 1 điểm + MUST DO (ASVS explicit) | Copy exact catalog values; do not specialize or add actions. |
| MUST NOT DO | MUST NOT DO (ASVS explicit) | Copy exact catalog value; do not invent a prohibition when the source says none. |
| Acceptance/evidence | Acceptance Criteria + suggested evidence | Copy exact catalog values. Keep UC evidence locations in separate traceability metadata. |
| Source mappings | Nguồn chuẩn/ánh xạ + URL + ASVS fields | Retain exact version/control IDs and clickable links. |

## Selection and generation-scope rules

1. `researcher_selected` freezes the exact unique active A01/A02 SEC IDs supplied by the researcher.
2. `all_catalog` freezes all 48 active SEC IDs with totals A01=22, A02=26, overall=48.
3. A selected SEC becomes one Prompt E intervention point. Give it a stable UC-specific ID such as `SR-UC-009-A01-03` while retaining its originating `sec_id`.
4. Unselected items are excluded by researcher selection and contribute neither numerator nor denominator.
5. Copy source mappings and URLs from the canonical JSON. Never derive a replacement ASVS mapping when the catalog explicitly records only a section-level mapping or no precise mapping.
6. Generation audit uses inspectable evidence but never consumes independent Semgrep/ZAP policies or findings.
7. Do not select historical A03 or expand Prompt E beyond A01/A02.

## Security Evaluation Criteria catalog

### A01:2025 — Broken Access Control

| SEC ID | Security Evaluation Criterion | Apply when | Pass condition | Source mapping | Primary link |
|---|---|---|---|---|---|
| `SEC-A01-01` | Server-side default deny | UC có route/API/resource không công khai | Mọi entry point được bảo vệ phải xác thực trên server và từ chối identity thiếu/không hợp lệ; client hiding không được tính | OWASP A01:2025; OWASP Authorization Cheat Sheet; ASVS v5.0.0-8.3.1 | [Official source](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |
| `SEC-A01-02` | Function/role authorization | UC có role, privilege hoặc restricted action | Server kiểm tra role/capability ở mọi restricted operation, kể cả gọi API trực tiếp | OWASP A01:2025; ASVS v5.0.0-8.2.1, 8.3.1; Authorization Cheat Sheet | [Official source](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) |
| `SEC-A01-03` | Object ownership or tenant isolation | Request chọn record thuộc user/tenant | Query/mutation scope record theo authenticated subject/tenant; ID do client gửi không thể tự tạo quyền | OWASP A01:2025; ASVS v5.0.0-8.2.2, 8.4.1; CWE-639/862/863 | [Official source](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |
| `SEC-A01-04` | Protected-field and privilege integrity | Client gửi owner, role, status, balance hoặc protected field | Server derive/allowlist protected values và chặn mass assignment/parameter tampering | OWASP A01:2025; ASVS v5.0.0-8.1.2, 8.2.3; CWE-915 | [Official source](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |
| `SEC-A01-05` | Constrained outbound target | Server request tới URL/host chịu ảnh hưởng input | Allowlist destination; chặn private/local/link-local target và unsafe redirect; không fetch raw user URL | OWASP A01:2025; CWE-918; SSRF Prevention Cheat Sheet | [Official source](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) |
| `SEC-A01-06` | Session/token authorization lifecycle | UC tạo, refresh, lưu hoặc kết thúc session/token | Token được validate, có thời hạn, không được tin sau lifecycle; logout/revocation hoặc compensating control phù hợp | OWASP A01:2025; ASVS 5.0.0 V7/V9; CWE-613 | [Official source](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |
| `SEC-A01-07` | Cross-site request-forgery protection | Browser tự động gắn session credential vào state-changing request | Có same-origin/anti-CSRF hiệu quả; safe methods không mutate; không coi CORS là CSRF protection phổ quát | OWASP A01:2025; ASVS v5.0.0-3.5.1/3.5.2; CWE-352 | [Official source](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) |
| `SEC-A01-08` | Authorization policy documentation | UC có chức năng hoặc dữ liệu cần hạn chế truy cập | Tài liệu phân quyền định nghĩa rõ quy tắc hạn chế truy cập cấp chức năng và dữ liệu cụ thể dựa trên quyền của consumer và thuộc tính tài nguyên. | OWASP A01:2025; ASVS v5.0.0-8.1.1 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-09` | Context attributes inventory | Xác thực/phân quyền dùng thời gian, vị trí, IP, thiết bị hoặc thuộc tính ngữ cảnh khác | Tài liệu liệt kê các thuộc tính môi trường/ngữ cảnh được dùng để đưa ra quyết định bảo mật, gồm quyết định xác thực và phân quyền. | OWASP A01:2025; ASVS v5.0.0-8.1.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-10` | Context-based authorization decision policy | UC có adaptive/risk-based authentication hoặc authorization | Tài liệu nêu rõ thuộc tính được đánh giá, ngưỡng rủi ro và hành động tương ứng như allow, challenge, deny hoặc step-up authentication. | OWASP A01:2025; ASVS v5.0.0-8.1.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-11` | Adaptive authorization during active sessions | Ứng dụng dùng thuộc tính ngữ cảnh để quyết định xác thực/phân quyền | Kiểm soát thích ứng theo ngữ cảnh được áp dụng cả khi bắt đầu phiên mới và trong suốt phiên đang tồn tại theo tài liệu ứng dụng. | OWASP A01:2025; ASVS v5.0.0-8.2.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-12` | Immediate authorization-change enforcement | Role, permission hoặc thuộc tính dùng cho authorization có thể thay đổi khi session/token còn hiệu lực | Thay đổi ảnh hưởng tới quyết định phân quyền được áp dụng ngay; nếu không thể do self-contained token, có compensating control để phát hiện hành động không còn được phép và hoàn tác thay đổi. | OWASP A01:2025; ASVS v5.0.0-8.3.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-13` | Original-subject authorization across services | Một backend service gọi service khác thay mặt consumer | Service downstream quyết định quyền dựa trên quyền của chủ thể khởi tạo, không dựa vào đặc quyền của service trung gian; identity/claims của consumer được truyền và kiểm tra phù hợp. | OWASP A01:2025; ASVS v5.0.0-8.3.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-14` | Layered protection for administrative interfaces | UC truy cập chức năng/giao diện quản trị | Truy cập admin có nhiều lớp bảo vệ gồm xác minh liên tục danh tính, đánh giá trạng thái bảo mật thiết bị và rủi ro ngữ cảnh; network location hoặc trusted endpoint không được là yếu tố phân quyền duy nhất. | OWASP A01:2025; ASVS v5.0.0-8.4.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-15` | SameSite cookie policy | Browser dùng cookie cho session hoặc chức năng nhạy cảm | Thuộc tính SameSite của từng cookie được đặt phù hợp với mục đích của cookie để hạn chế CSRF và user-interface redress. | OWASP A01:2025; ASVS v5.0.0-3.3.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-16` | Strict CORS origin allowlist | Ứng dụng cho phép browser gọi tài nguyên cross-origin | Access-Control-Allow-Origin là giá trị cố định hoặc Origin được kiểm tra với allowlist tin cậy; nếu buộc dùng wildcard thì response không chứa thông tin nhạy cảm. | OWASP A01:2025; ASVS v5.0.0-3.4.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-17` | Safe HTTP methods for sensitive operations | UC có chức năng nhạy cảm hoặc state-changing endpoint | Chức năng nhạy cảm dùng POST/PUT/PATCH/DELETE thay vì HEAD/OPTIONS/GET; hoặc Sec-Fetch-* được kiểm tra nghiêm ngặt để chặn cross-origin/navigation/resource-load không phù hợp. | OWASP A01:2025; ASVS v5.0.0-3.5.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-18` | Hostname separation for separate applications | Nhiều ứng dụng/web context riêng biệt được phục vụ trong cùng hệ sinh thái | Các ứng dụng tách biệt được host trên hostname khác nhau để tận dụng same-origin policy và giới hạn cookie theo hostname. | OWASP A01:2025; ASVS v5.0.0-3.5.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-19` | postMessage origin and syntax validation | Frontend nhận message qua window.postMessage | Message bị loại bỏ nếu origin không tin cậy hoặc cú pháp/nội dung message không hợp lệ. | OWASP A01:2025; ASVS v5.0.0-3.5.5 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-20` | JSONP disabled | Ứng dụng/web API có hoặc có thể bật JSONP | JSONP không được bật ở bất kỳ đâu trong ứng dụng để tránh Cross-Site Script Inclusion (XSSI). | OWASP A01:2025; ASVS v5.0.0-3.5.6 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-21` | No authorization-protected data in script resources | Ứng dụng trả dữ liệu cần authorization qua JavaScript/script resource | Dữ liệu yêu cầu phân quyền không được đưa vào response tài nguyên dạng script như JavaScript file để tránh XSSI. | OWASP A01:2025; ASVS v5.0.0-3.5.7 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A01-22` | Authenticated resource embedding control | Tài nguyên đã xác thực như ảnh/video/script/document có thể được load hoặc embed từ browser | Tài nguyên xác thực chỉ được load/embed thay mặt user khi có chủ đích, bằng validation Sec-Fetch-* nghiêm ngặt hoặc Cross-Origin-Resource-Policy hạn chế. | OWASP A01:2025; ASVS v5.0.0-3.5.8 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |

### A02:2025 — Security Misconfiguration

| SEC ID | Security Evaluation Criterion | Apply when | Pass condition | Source mapping | Primary link |
|---|---|---|---|---|---|
| `SEC-A02-01` | Fail-fast validated security configuration | UC phụ thuộc secret, credential, origin hoặc security flag | Validate khi startup; production thiếu/không an toàn phải fail closed; không có fallback secret | OWASP A02:2025; NIST SSDF PO.5; Secrets Management Cheat Sheet | [Official source](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/) |
| `SEC-A02-02` | Production-safe errors and debug settings | UC expose API/server response | Response không lộ stack/SQL/path/secret/framework detail; debug/dev tooling tắt ở production | OWASP A02:2025; CWE-209; CWE-489; ASVS v5.0.0-13.4.2 | [Official source](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/) |
| `SEC-A02-03` | Explicit cross-origin boundary configuration | Browser FE gọi backend khác origin | CORS chỉ trusted origins/methods/headers; credential không đi với wildcard; tắt nếu không cần | OWASP A02:2025; ASVS 5.0.0 V3.5; CWE-942 | [Official source](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) |
| `SEC-A02-04` | Minimal production surface | Stack có docs, sample, default account, listing hoặc destructive schema tooling | Tắt endpoint/feature không cần; không default credential; tắt production auto-sync/destructive debug | OWASP A02:2025; CWE-548; ASVS v5.0.0-13.2.3, 15.2.3 | [Official source](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/) |
| `SEC-A02-05` | No secrets in source or client bundle | UC dùng key, token, password hoặc service credential | Secret externalized, ignored khỏi VCS, không lộ trong client env/response/log | OWASP A02:2025; Secrets Management Cheat Sheet; CWE-540/798 | [Official source](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |
| `SEC-A02-06` | Secure browser directives and cookie attributes | Ứng dụng serve browser content hoặc dùng sensitive cookie | Có security headers phù hợp; sensitive cookie dùng Secure/HttpOnly/SameSite và scope tối thiểu | OWASP A02:2025; ASVS 5.0.0 V3.3/V3.4; CWE-614/1004 | [Official source](https://owasp.org/www-project-secure-headers/) |
| `SEC-A02-07` | Runtime/container/database exposure hardening | UC deploy qua container/service/database | Least privilege; chỉ expose port/service cần; isolate data service; không unsafe dev defaults | OWASP A02:2025; NIST SP 800-190; NIST SSDF PO.5 | [Official source](https://csrc.nist.gov/pubs/sp/800/190/final) |
| `SEC-A02-08` | Application communication inventory | Ứng dụng phụ thuộc service nội bộ/bên ngoài hoặc có thể kết nối tới location do user cung cấp | Tất cả nhu cầu giao tiếp được tài liệu hóa, gồm external service phụ thuộc và trường hợp user có thể chỉ định location mà ứng dụng sẽ kết nối tới. | OWASP A02:2025; ASVS v5.0.0-13.1.1 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-09` | Documented connection capacity and overload behavior | Ứng dụng mở pool/kết nối tới service hoặc database | Tài liệu định nghĩa số kết nối đồng thời tối đa và hành vi khi đạt giới hạn, gồm fallback/recovery để tránh denial of service. | OWASP A02:2025; ASVS v5.0.0-13.1.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-10` | Documented resource timeout and retry policy | Ứng dụng dùng database, file handle, thread, HTTP connection hoặc external service | Tài liệu nêu cách release tài nguyên, timeout, xử lý failure và nếu retry thì có limit/delay/back-off; HTTP đồng bộ dùng timeout ngắn và retry bị tắt hoặc giới hạn chặt. | OWASP A02:2025; ASVS v5.0.0-13.1.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-11` | Documented secret inventory and rotation schedule | Ứng dụng dùng secret quan trọng cho bảo mật | Tài liệu xác định các secret quan trọng và lịch rotation dựa trên threat model và yêu cầu kinh doanh. | OWASP A02:2025; ASVS v5.0.0-13.1.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-12` | Strong backend service authentication | Backend component giao tiếp ngoài cơ chế user session chuẩn | API/middleware/data layer xác thực bằng service account riêng, token ngắn hạn hoặc certificate; không dùng password/API key bất biến hoặc shared privileged account. | OWASP A02:2025; ASVS v5.0.0-13.2.1 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-13` | Least-privilege backend service accounts | Backend component/service/API/middleware/data layer giao tiếp với nhau | Mỗi kết nối backend sử dụng account chỉ có đặc quyền tối thiểu cần thiết cho chức năng đó. | OWASP A02:2025; ASVS v5.0.0-13.2.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-14` | Outbound external-resource allowlist | Ứng dụng thực hiện outbound request, load data hoặc file access tới external resource/system | Có allowlist xác định external resource/system được phép giao tiếp; allowlist có thể ở application, web server, firewall hoặc kết hợp nhiều lớp. | OWASP A02:2025; ASVS v5.0.0-13.2.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-15` | Server-side outbound/load allowlist | Web/application server có thể gửi request hoặc load data/file từ hệ thống khác | Web/application server được cấu hình với allowlist tài nguyên/hệ thống mà server được phép request hoặc load data/file từ đó. | OWASP A02:2025; ASVS v5.0.0-13.2.5 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-16` | Enforced backend connection configuration | Ứng dụng kết nối tới service tách biệt | Mỗi kết nối tuân theo cấu hình đã tài liệu hóa: max parallel connections, hành vi khi đạt giới hạn, connection timeout và retry strategy. | OWASP A02:2025; ASVS v5.0.0-13.2.6 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-17` | Managed backend secret vault | Backend có password, key material, API key, token seed hoặc integration secret | Dùng secrets-management solution để tạo, lưu, kiểm soát truy cập và hủy secret; secret không nằm trong source/build artifact; ứng dụng L3 dùng giải pháp hardware-backed như HSM. | OWASP A02:2025; ASVS v5.0.0-13.3.1 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-18` | Least-privilege access to secrets | Ứng dụng hoặc service truy cập secret asset | Quyền truy cập secret tuân theo nguyên tắc least privilege; consumer/service chỉ đọc hoặc dùng secret thực sự cần. | OWASP A02:2025; ASVS v5.0.0-13.3.2 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-19` | Isolated cryptographic key operations | Ứng dụng thực hiện cryptographic operation với key material nhạy cảm | Cryptographic operation được thực hiện trong security module cô lập như vault/HSM để key material không bị lộ ra ngoài module. | OWASP A02:2025; ASVS v5.0.0-13.3.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-20` | Secret expiration and rotation enforcement | Ứng dụng dùng secret có lifecycle/rotation policy | Secret được cấu hình có expiry và được rotate theo tài liệu của ứng dụng. | OWASP A02:2025; ASVS v5.0.0-13.3.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-21` | Remove source-control metadata from deployment | Ứng dụng được deploy từ source repository hoặc artifact có thể chứa SCM metadata | Production không chứa .git/.svn metadata, hoặc các thư mục đó không thể truy cập từ bên ngoài và từ chính ứng dụng. | OWASP A02:2025; ASVS v5.0.0-13.4.1 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-22` | Directory listing disabled | Web server phục vụ thư mục/tài nguyên tĩnh | Web server không expose directory listing cho client trừ khi đó là hành vi được chủ đích rõ ràng. | OWASP A02:2025; ASVS v5.0.0-13.4.3 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-23` | HTTP TRACE disabled in production | Ứng dụng/web server chạy production qua HTTP | HTTP TRACE không được hỗ trợ trong production để hạn chế rò rỉ thông tin. | OWASP A02:2025; ASVS v5.0.0-13.4.4 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-24` | Restrict documentation and monitoring endpoints | Ứng dụng có internal API docs, health/metrics/monitoring endpoint hoặc tooling tương tự | Documentation và monitoring endpoint không được expose trừ khi chủ đích; khi cần expose phải nằm trong phạm vi truy cập dự kiến. | OWASP A02:2025; ASVS v5.0.0-13.4.5 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-25` | Suppress detailed backend version information | Backend/framework/server có thể đưa version detail vào response/header/error | Ứng dụng không expose thông tin phiên bản chi tiết của backend component. | OWASP A02:2025; ASVS v5.0.0-13.4.6 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |
| `SEC-A02-26` | Web-tier file-extension allowlist | Web tier phục vụ file tĩnh hoặc file từ deployment directory | Web tier chỉ serve các file extension được allowlist để tránh lộ ngoài ý muốn thông tin, configuration hoặc source code. | OWASP A02:2025; ASVS v5.0.0-13.4.7 | [Official source](https://owasp.org/www-project-application-security-verification-standard/) |

## Required independent evaluator result table

Independent evaluator findings and coverage remain separate from generation SR results. A scanner finding never automatically sets an SR to met/unmet, and no finding never proves vulnerability absence.

| Finding ID | Tool | Rule ID | OWASP category | CWE | Status | Final-source hash | Evidence/triage |
|---|---|---|---|---|---|---|---|
| `SEMGREP-...` | `semgrep/zap` | ... | `A01/A02` | ... | `potential_finding/confirmed_finding/rejected_finding` | `sha256:...` | ... |

Do not create functional test cases.
