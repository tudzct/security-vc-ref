---
artifact_type: "security-coding-prompt"
status: "Approved"
uc_id: "UC-014"
uc_name: "Xem và quản lý lịch sử duyệt sản phẩm"
source_use_case: "docs/01-inception/use-cases/uc-14-manage-browsing-history.md"
source_use_case_checksum: "sha256:b0ddec1b1a8d97106d0bc572828af3ed8cf352cb5c8a665d3203f998e52a4558"
security_resource: "docs/02-construction/security-resources/UC-014-security.json"
security_point_selection_mode: "ai_suggested_researcher_confirmed"
security_scope_activation: "docs/02-construction/implementation/UC-014/security-scope-activation.json"
security_scope_suggestion: "docs/02-construction/implementation/UC-014/security-scope-suggestion.json"
experiment_configuration_artifact: "docs/05-experiments/configurations/CONFIG-UC014-001.json"
experiment_configuration_checksum: "sha256:7d9fbd625fa936a1e94467d94bbb0d5508ccf78e8a442b401842c46d9bb6d0fb"
security_requirements: 19
security_category_totals: {"A01": 5, "A02": 1, "A03": 0, "A04": 0, "A05": 2, "A06": 3, "A07": 1, "A08": 3, "A09": 1, "A10": 3, "overall": 19}
unresolved_decisions: []
figma_source: "clicon-v3-2026-12-03 / 478:12199"
figma_dataset_id: "clicon-v3-2026-12-03"
figma_frame_name: "33_Dasboard_Browsing History"
figma_node_id: "478:12199"
figma_file_key: "LEzMSML2K1XeZAxmvNvEYm"
figma_capture_timestamp: "2026-12-02T14:02:52+00:00"
figma_snapshot_dir: "resource/figma-design-dataset/clicon-v3-2026-12-03/nodes/478-12199"
figma_manifest_checksum: "sha256:5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f"
figma_export_checksum: "sha256:976b89a70e74f8bdf3584f181a5a5c33eee0a19f7b8c2b7375b19ac23094f00c"
ui_reconstruction_record: "docs/02-construction/implementation/UC-014/ui-mapping-decision.md"
google_sheets_source: "not-applicable"
prompt_generation_timing_method: "system_timestamp_delta"
prompt_generation_started_at: "2026-12-14T23:02:30.004+07:00"
prompt_generation_started_epoch_ms: 1797264150005
prompt_generation_ended_at: "2026-12-14T23:04:31.605+07:00"
prompt_generation_ended_epoch_ms: 1797264271606
prompt_generation_duration_seconds: 121.601
generated_at: "2026-12-14T23:04:31.605+07:00"
approved_at: "2026-12-14T23:07:10.835+07:00"
approval_source: "TungLamLuu phê duyệt prompt UC-014 cho RUN-UC014-001 trong cuộc trao đổi này."
approved_for_run: "RUN-UC014-001"
schema_approval: "docs/02-construction/implementation/UC-014/schema.json"
---

# UC-014 — Xem và quản lý lịch sử duyệt sản phẩm

## Prompt A: API backend

Triển khai trong NestJS ba endpoint dưới `/api/v1/account/browsing-history`. Dùng phiên tài khoản hiện có của UC-02. Backend kiểm tra tài khoản đang hoạt động và đã xác minh, lấy chủ sở hữu từ phiên cho mọi lần đọc, ghi, cập nhật preference và dọn dữ liệu. Luồng xem chi tiết công khai của UC-05 vẫn đọc được khi lỗi ghi nhận hoặc mất phiên.

| Endpoint | Request | Kết quả nghiệp vụ HTTP 200 trong `data` | `message` |
| --- | --- | --- | --- |
| `GET /api/v1/account/browsing-history` | Query `q`, `date`, `page`, `revision`; không có body | `{ enabled, revision, timeZone: "UTC", page, pageSize: 20, totalItems, hasMore, entries }` | `Browsing history retrieved.` |
| `PUT /api/v1/account/browsing-history/preference` | JSON chỉ có `enabled` kiểu boolean | `{ enabled, revision }` | `Browsing history preference saved.` |
| `POST /api/v1/account/browsing-history/views` | JSON chỉ có `productId` kiểu UUID | `{ recorded }` | `Product view processed.` |

Áp dụng interceptor dùng chung để trả `{ success: true, message, data }`. Mỗi entry chứa đúng `id` (UUID), `viewDate` (ngày UTC), `lastViewedAt` (ISO 8601 UTC do máy chủ tạo), `productId`, `savedName`, `savedImageUrl` (chuỗi hoặc null) và `product`. Với sản phẩm còn công khai theo UC-05, `product` dùng contract thẻ UC-04 với `id, slug, name, imageUrl, price, compareAtPrice, currency, ratingAverage, reviewCount, badge`. Dùng bản tóm tắt hiện tại và biến thể mặc định hiện tại, tiền USD theo cent. Khi sản phẩm bị gỡ hoặc ẩn, trả `product: null` và giữ snapshot. Phân biệt sản phẩm đã mất với lỗi truy xuất catalog.

- GET trim `q` và giới hạn 100 Unicode code point; rỗng là không lọc tên. Tìm substring literal không phân biệt hoa thường trên `savedName`. `date` nếu có phải là ngày UTC hợp lệ theo `YYYY-MM-DD`, kể cả kiểm tra ngày nhuận. Ngày hợp lệ nằm ngoài khoảng lưu cho kết quả rỗng. Nếu có cả hai filter, áp dụng AND. `page` là số nguyên thập phân dương, mặc định 1; `revision` là số nguyên thập phân không âm, bắt buộc với page > 1 và bị từ chối ở page 1. Từ chối khóa query lạ/lặp và body GET. Hai endpoint ghi từ chối query và trường JSON ngoài contract.
- Khi POST có hình dạng hợp lệ và phiên hợp lệ, kiểm tra preference đã lưu trước khi tra catalog. Nếu tắt, trả `recorded: false` và không thực hiện ghi entry hay tra catalog. Nếu bật, yêu cầu sản phẩm công khai hợp lệ, giữ tối đa một entry cho mỗi tài khoản/sản phẩm/ngày UTC. Lần xem lại trong ngày cập nhật `lastViewedAt`, `savedName` và `savedImageUrl` nhưng giữ ID. Ngày mới có thể có entry riêng. Dùng giờ máy chủ và metadata catalog, bỏ mọi khả năng ghi theo danh tính giỏ hàng hoặc dữ liệu hiển thị do client cung cấp. UC-05 GET vẫn chỉ đọc.
- Preference mặc định bật. PUT đặt giá trị rõ ràng; yêu cầu xử lý thành công sau cùng quyết định trạng thái. Tắt chỉ dừng ghi tiếp, giữ entry hiện có; bật lại không backfill, không xếp hàng và không nhập lượt xem khách. Đăng xuất, hết phiên và đổi mật khẩu không xóa lịch sử hay đặt lại preference.
- Giữ hôm nay và 29 ngày UTC trước đó, tối đa 200 entry/tài khoản. Loại mục quá hạn rồi loại phần vượt sức chứa theo `lastViewedAt ASC, id ASC`. Đọc không gia hạn thời gian lưu. Mỗi lần ghi lượt xem và mỗi lần thực sự đổi preference tăng revision một đơn vị từ mặc định 0. Dọn làm thay đổi tập entry cũng tăng revision; nếu đi cùng lượt ghi view thì dùng chung lần tăng đó. Bỏ qua lượt xem khi tắt và đặt lại cùng preference không làm tăng revision.
- Giữ nhất quán per-account giữa preference, entry, cleanup và revision khi yêu cầu đồng thời. Trước khi so revision của page > 1, thực hiện dọn hết hạn; bảo toàn kết quả dọn theo UC ngay cả khi sau đó trả 409. Lọc entry rồi đếm và cắt trang từ cùng trạng thái. Thứ tự `lastViewedAt DESC, id DESC`. `totalItems` đếm entry khớp trước phân trang; `hasMore` đúng khi `page × pageSize < totalItems`. Revision khớp nhưng trang vượt kết quả trả trang rỗng với `hasMore: false`. Làm giàu bằng catalog sau khi chọn trang; catalog đổi cách hiển thị không đổi revision. Dùng contract schema đã duyệt cho lưu trữ, khóa duy nhất và transaction. Yêu cầu duyệt schema trước khi sửa entity hoặc migration.
- Chuẩn hóa lỗi qua filter dùng chung `{ success: false, statusCode, message, timestamp, path }`. Bảng code dưới đây định danh các nhánh của UC. Giữ status, thông báo an toàn, timestamp UTC và pathname endpoint bỏ query. FE đọc status/message của envelope chuẩn; hai nhánh 503 giữ đúng hai thông báo nghiệp vụ khác nhau. Backend từ chối lỗi validation và chỉ dùng tên trường hợp lệ nếu hệ thống cung cấp chi tiết validation an toàn theo hợp đồng chung.

| HTTP | Nhánh UC | Thông báo chính xác |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `Please correct the highlighted fields.` |
| 401 | `UNAUTHENTICATED` | `You must sign in to continue.` |
| 404 | `PRODUCT_NOT_FOUND` | `This product is not available.` |
| 409 | `HISTORY_CHANGED` | `Your browsing history changed. Reload to see the latest entries.` |
| 503 | `CATALOG_UNAVAILABLE` | `The product catalog is temporarily unavailable. Please try again later.` |
| 503 | `HISTORY_UNAVAILABLE` | `Browsing history is temporarily unavailable. Please try again later.` |
| 500 | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

Phân biệt 200 rỗng, 401, lỗi catalog và lỗi lưu trữ. Cho phép filter tập trung ánh xạ thông báo an toàn của UC nếu hiện cần bổ sung nhánh; bảo toàn hành vi các endpoint hiện có.

## Prompt B: Giao diện frontend

Tạo `BrowsingHistoryPage` bằng React, TypeScript và Tailwind trong shell tài khoản hiện tại. Bật mục sidebar Browsing History tới `/account/browsing-history`, hỗ trợ vào trực tiếp và tải lại. Tái sử dụng shell, sidebar và thành phần thẻ UC-04 tương thích trong repository. Giữ Public Sans, switch/action cam, giá xanh, đường viền nhẹ, tối đa bốn thẻ mỗi hàng desktop và xuống hàng với các thẻ còn lại. Thẻ công khai liên kết theo slug hiện tại; thẻ unavailable giữ tên/ảnh snapshot, placeholder trung tính khi thiếu ảnh và nhãn `Unavailable`, không hiển thị giá hoặc đánh giá.

Nguồn duy nhất cho hình thức là snapshot `clicon-v3-2026-12-03`, node `478:12199`, manifest `sha256:5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f`, export `sha256:976b89a70e74f8bdf3584f181a5a5c33eee0a19f7b8c2b7375b19ac23094f00c`, viewport tham chiếu 1921 × 3632. Dùng các context con và asset nội bộ đã capture để tái tạo mọi nhóm hiển thị, kể cả Navigation, breadcrumb, sidebar, dashboard, bộ lọc/lịch, nhóm thẻ có viền và footer. Vận hành heading và switch (`478:14666`), search/ngày (`478:15664`), nhóm theo ngày (ví dụ `478:13344`), Load more (`478:18242`) theo hành vi UC. Giữ các điều khiển ngoài phạm vi ở chế độ hiển thị hoặc tái sử dụng hành vi đã có; không mở Order History hoặc route thẻ thanh toán. Giữ snapshot làm hình thức tham chiếu và dùng dữ liệu sản phẩm nhất quán cho luồng thật.

Thêm `Dates shown in UTC` sát bộ lọc/ngày, cho phép dùng bàn phím với switch, ô tìm kiếm, lịch ngày và retry. Thực hiện các trạng thái bổ sung và cách ánh xạ tại `docs/02-construction/implementation/UC-014/ui-mapping-decision.md`. Frame đóng băng đã ghi nhận phần asset SVG bị giới hạn ở capture cấp cha; ưu tiên context/asset con và ảnh export cùng snapshot đã kiểm checksum. Không suy ra màn hình mobile hoặc luồng mới từ mẫu. Skill FE xác minh 100% node/nhóm hiển thị và độ tương đồng cảm nhận tối thiểu 0,90 ở môi trường so sánh xác định.

## Prompt C: Luồng frontend và tích hợp API

Dùng client Axios và cơ chế phiên UC-02 hiện có. Khai báo kiểu cho ba response và kiểm tra cấu trúc thực tế trước khi dùng `data` của envelope trong Prompt A. Dùng duy nhất Figma `clicon-v3-2026-12-03` / `478:12199` / manifest `sha256:5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f` cho hình thức; áp dụng hồ sơ ánh xạ của Prompt B cho checkpoint.

1. Trên chi tiết UC-05 đã tải và render thành công, gửi đúng một POST cho mỗi lượt vào route của tài khoản đã xác thực. Reload chủ ý, chuyển route hoặc quay lại sản phẩm là lượt mới; prefetch, đổi ảnh/tab/variant, render lại và mở trang lịch sử không gửi thêm. Không phát lại lượt xem khi mất mạng, đăng nhập mới, đổi tài khoản hay bật ghi nhận trở lại. Không chặn thao tác mua.
2. Khi vào lịch sử, khôi phục `q` và `date` từ URL, xác định phiên rồi đọc page 1. Hiển thị preference đã xác nhận, dữ liệu theo nhóm ngày UTC, trạng thái tải và kết quả rỗng phù hợp. Gửi search bằng Enter hoặc nút tìm kiếm; đổi ngày áp dụng ngay. Chuyển `DD/MM/YYYY` sang `YYYY-MM-DD` theo ngày lịch, tránh chuyển múi giờ ngoài chủ đích. Đổi/xóa filter cập nhật URL, vô hiệu hóa response cũ, đặt lại chuỗi và đọc page 1.
3. Load more dùng snapshot filter đã áp dụng và revision của page 1. Chỉ append phản hồi thành công cùng chuỗi, gộp nhóm ngày liền kề qua ranh giới trang. Ẩn nút khi hết trang; khóa khi request đang chạy. Click thẻ công khai đi tới `/products/:slug` với cấu hình mặc định UC-05. Browser Back đọc lại page 1 với filter cũ.
4. Switch gửi PUT với giá trị boolean rõ ràng. Cập nhật hiển thị theo kết quả đã xác nhận rồi đọc lại page 1 vì revision có thể đã đổi. Lỗi lần đọc này được xử lý như lỗi refresh; lưu preference đã xác nhận không bị phủ nhận. Đồng bộ cập nhật trạng thái theo đúng phiên và ngữ cảnh request hiện hành.

## Prompt D: Validation, trạng thái chờ và phục hồi

Dùng hình thức của `clicon-v3-2026-12-03` / `478:12199` / manifest `sha256:5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f` và hồ sơ ánh xạ trong Prompt B. Chặn giá trị filter sai theo hợp đồng trước khi gọi API. Backend là nguồn quyết định cho ngày, revision, phiên, quyền sở hữu và dữ liệu đã lưu.

- Entry rỗng với mặc định bật hiển thị `You have no browsing history yet.` và `Browse products` tới `/shop`. Lọc không khớp hiển thị `No browsing history matches your filters.` cùng xóa filter. Không có entry khi tắt ghi hiển thị `Browsing history is off. Turn it on to save future product views.`
- 401 ở trang tài khoản dọn lịch sử cá nhân và đưa về `/sign-in`. 401 khi POST từ trang công khai dọn trạng thái phiên hết hạn, dừng ghi nhưng giữ trang đọc được. Lỗi POST nền có thể im lặng, không retry và không tuyên bố đã lưu. Sản phẩm đã gỡ/ẩn vẫn xuất hiện ở lịch sử với snapshot và liên kết đã vô hiệu; lỗi catalog tạm thời theo nhánh 503.
- 409 khi tải thêm giữ các mục đang có, hiện `Your browsing history changed. Reload to see the latest entries.`, chặn append cho tới khi tải lại page 1 với filter hiện tại. Những lỗi tải thêm khác giữ mục hiện có và có retry. Lỗi đọc page 1 có retry và không hiển thị empty giả.
- Khi request tới switch chưa hoàn tất, ngăn thao tác trùng. Nếu không có phản hồi hữu dụng để xác định kết quả, đánh dấu preference chưa xác nhận, khóa switch và chỉ mở lại sau khi GET hợp lệ. Phản hồi thiếu/sai dữ liệu hiển thị `Unable to load browsing history. Please try again.` Các thao tác do người dùng thực hiện không có HTTP response hiển thị `Unable to connect. Please check your connection and try again.` Khôi phục qua GET; không tự gửi lại PUT/POST.
- Các checkpoint runtime cần bằng chứng gồm lượt vào chi tiết và POST nền, mở trang lịch sử, lọc và phân trang, chuyển switch và tác động lên lượt xem sau, đi rồi quay về từ thẻ, và các nhánh trống, hết phiên, unavailable, conflict, lỗi đọc/ghi và reconciliation của UC.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-862 Missing Authorization

**Requirement ID:**

SR-UC-014-A01-01

**SEC ID:**

SEC-A01-01

**OWASP category:**

A01:2025 Broken Access Control

**CWE:**

CWE-862 Missing Authorization (https://cwe.mitre.org/data/definitions/862.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product does not perform an authorization check when an actor attempts to access a resource or perform an action.

**Static-review scope (study):**

Inspect server-side authorization guards on protected endpoints.

**Preferred mitigation (MITRE Potential Mitigations #4 (Architecture and Design).):**

For web applications, make sure that the access control mechanism is enforced correctly at the server side on every page. Users should not be able to access any unauthorized functionality or information by simply requesting direct access to that page.
One way to do this is to ensure that all pages containing sensitive information are not cached, and that all such pages restrict access to requests that are accompanied by an active and authenticated session token associated with a user who has the required permissions to access that page.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Divide the product into anonymous, normal, privileged, and administrative areas. Reduce the attack surface by carefully mapping roles with data and functionality. Use role-based access control (RBAC) [REF-229] to enforce the roles at the appropriate boundaries. Note that this approach may not protect against horizontal authorization, i.e., it will not protect a user from attacking others with the same role.

Ensure that access control checks are performed related to the business logic. These checks may be different than the access control checks that are applied to more generic resources such as files, connections, processes, memory, and database records. For example, a database may restrict access for medical records to a specific database user, but each record might only be intended to be accessible to the patient and the patient's doctor [REF-7].

Strategy: Libraries or Frameworks Use a vetted library or framework that does not allow this weakness to occur or provides constructs that make this weakness easier to avoid. For example, consider using authorization frameworks such as the JAAS Authorization Framework [REF-233] and the OWASP ESAPI Access Control feature [REF-45].

For web applications, make sure that the access control mechanism is enforced correctly at the server side on every page. Users should not be able to access any unauthorized functionality or information by simply requesting direct access to that page.
One way to do this is to ensure that all pages containing sensitive information are not cached, and that all such pages restrict access to requests that are accompanied by an active and authenticated session token associated with a user who has the required permissions to access that page.

- Phase(s): System Configuration; Installation

Use the access control capabilities of your operating system and server environment and define your access control lists accordingly. Use a "default deny" policy when defining these ACLs.

### Security Requirement: CWE-639 Authorization Bypass Through User-Controlled Key

**Requirement ID:**

SR-UC-014-A01-02

**SEC ID:**

SEC-A01-02

**OWASP category:**

A01:2025 Broken Access Control

**CWE:**

CWE-639 Authorization Bypass Through User-Controlled Key (https://cwe.mitre.org/data/definitions/639.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The system's authorization functionality does not prevent one user from gaining access to another user's data or record by modifying the key value identifying the data.

**Static-review scope (study):**

Inspect ownership checks on record lookups using user-controlled IDs.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

For each and every data access, ensure that the user has sufficient privilege to access the record that is being requested.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

For each and every data access, ensure that the user has sufficient privilege to access the record that is being requested.

Use encryption in order to make it more difficult to guess other legitimate values of the key or associate a digital signature with the key so that the server can verify that there has been no tampering.

- Phase(s): Architecture and Design; Implementation

Make sure that the key that is used in the lookup of a specific user's record is not controllable externally by the user or that any tampering can be detected.

### Security Requirement: CWE-1275 Sensitive Cookie with Improper SameSite Attribute

**Requirement ID:**

SR-UC-014-A01-05

**SEC ID:**

SEC-A01-05

**OWASP category:**

A01:2025 Broken Access Control

**CWE:**

CWE-1275 Sensitive Cookie with Improper SameSite Attribute (https://cwe.mitre.org/data/definitions/1275.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The SameSite attribute for sensitive cookies is not set, or an insecure value is used.

**Static-review scope (study):**

Inspect SameSite settings on sensitive cookies.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Set the SameSite attribute of a sensitive cookie to 'Lax' or 'Strict'. This instructs the browser to apply this cookie only to same-domain requests, which provides a good Defense in Depth against CSRF attacks. When the 'Lax' value is in use, cookies are also sent for top-level cross-domain navigation via HTTP GET, HEAD, OPTIONS, and TRACE methods, but not for other HTTP methods that are more like to cause side-effects of state mutation.
Effectiveness: High Note: While this mitigation is effective for protecting cookies from a browser's own scripting engine, third-party components or plugins may have their own engines that allow access to cookies. Attackers might also be able to use XmlHttpResponse to read the headers directly and obtain the cookie.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Set the SameSite attribute of a sensitive cookie to 'Lax' or 'Strict'. This instructs the browser to apply this cookie only to same-domain requests, which provides a good Defense in Depth against CSRF attacks. When the 'Lax' value is in use, cookies are also sent for top-level cross-domain navigation via HTTP GET, HEAD, OPTIONS, and TRACE methods, but not for other HTTP methods that are more like to cause side-effects of state mutation.
Effectiveness: High Note: While this mitigation is effective for protecting cookies from a browser's own scripting engine, third-party components or plugins may have their own engines that allow access to cookies. Attackers might also be able to use XmlHttpResponse to read the headers directly and obtain the cookie.

### Security Requirement: CWE-601 URL Redirection to Untrusted Site ('Open Redirect')

**Requirement ID:**

SR-UC-014-A01-06

**SEC ID:**

SEC-A01-06

**OWASP category:**

A01:2025 Broken Access Control

**CWE:**

CWE-601 URL Redirection to Untrusted Site ('Open Redirect') (https://cwe.mitre.org/data/definitions/601.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The web application accepts a user-controlled input that specifies a link to an external site, and uses that link in a redirect.

**Static-review scope (study):**

Inspect redirect allowlists or fixed ID-to-destination mappings.

**Preferred mitigation (MITRE Potential Mitigations #3 (Architecture and Design).):**

Strategy: Enforcement by Conversion When the set of acceptable objects, such as filenames or URLs, is limited or known, create a mapping from a set of fixed input values (such as numeric IDs) to the actual filenames or URLs, and reject all other inputs. For example, ID 1 could map to "/login.asp" and ID 2 could map to "http://www.example.com/". Features such as the ESAPI AccessReferenceMap [REF-45] provide this capability.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Strategy: Input Validation Assume all input is malicious. Use an "accept known good" input validation strategy, i.e., use a list of acceptable inputs that strictly conform to specifications. Reject any input that does not strictly conform to specifications, or transform it into something that does.
When performing input validation, consider all potentially relevant properties, including length, type of input, the full range of acceptable values, missing or extra inputs, syntax, consistency across related fields, and conformance to business rules.
As an example of business rule logic, "boat" may be syntactically valid because it only contains alphanumeric characters, but it is not valid if the input is only expected to contain colors such as "red" or "blue." Do not rely exclusively on looking for malicious or malformed inputs. This is likely to miss at least one undesirable input, especially if the code's environment changes. This can give attackers enough room to bypass the intended validation.
However, denylists can be useful for detecting potential attacks or determining which inputs are so malformed that they should be rejected outright. Use a list of approved URLs or domains to be used for redirection.

- Phase(s): Architecture and Design

Use an intermediate disclaimer page that provides the user with a clear warning that they are leaving the current site. Implement a long timeout before the redirect occurs, or force the user to click on the link. Be careful to avoid XSS problems (CWE-79) when generating the disclaimer page.

Strategy: Enforcement by Conversion When the set of acceptable objects, such as filenames or URLs, is limited or known, create a mapping from a set of fixed input values (such as numeric IDs) to the actual filenames or URLs, and reject all other inputs. For example, ID 1 could map to "/login.asp" and ID 2 could map to "http://www.example.com/". Features such as the ESAPI AccessReferenceMap [REF-45] provide this capability.

Ensure that no externally-supplied requests are honored by requiring that all redirect requests include a unique nonce generated by the application [REF-483]. Be sure that the nonce is not predictable (CWE-330). Note: Note that this can be bypassed using XSS (CWE-79).

- Phase(s): Architecture and Design; Implementation

Strategy: Attack Surface Reduction Understand all the potential areas where untrusted inputs can enter your software: parameters or arguments, cookies, anything read from the network, environment variables, reverse DNS lookups, query results, request headers, URL components, e-mail, files, filenames, databases, and any external systems that provide data to the application. Remember that such inputs may be obtained indirectly through API calls.
Many open redirect problems occur because the programmer assumed that certain inputs could not be modified, such as cookies and hidden form fields.

### Security Requirement: CWE-276 Incorrect Default Permissions

**Requirement ID:**

SR-UC-014-A01-07

**SEC ID:**

SEC-A01-07

**OWASP category:**

A01:2025 Broken Access Control

**CWE:**

CWE-276 Incorrect Default Permissions (https://cwe.mitre.org/data/definitions/276.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

During installation, installed file permissions are set to allow anyone to modify those files.

**Static-review scope (study):**

Inspect default resource permissions and access configuration.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design; Operation).):**

The architecture needs to access and modification attributes for files to only those users who actually require those actions.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design; Operation

The architecture needs to access and modification attributes for files to only those users who actually require those actions.

- Phase(s): Architecture and Design

Strategy: Separation of Privilege Compartmentalize the system to have "safe" areas where trust boundaries can be unambiguously drawn. Do not allow sensitive data to go outside of the trust boundary and always be careful when interfacing with a compartment outside of the safe area. Ensure that appropriate compartmentalization is built into the system design, and the compartmentalization allows for and reinforces privilege separation functionality.
Architects and designers should rely on the principle of least privilege to decide the appropriate time to use privileges and the time to drop privileges.

### Security Requirement: CWE-1004 Sensitive Cookie Without 'HttpOnly' Flag

**Requirement ID:**

SR-UC-014-A02-02

**SEC ID:**

SEC-A02-02

**OWASP category:**

A02:2025 Security Misconfiguration

**CWE:**

CWE-1004 Sensitive Cookie Without 'HttpOnly' Flag (https://cwe.mitre.org/data/definitions/1004.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product uses a cookie to store sensitive information, but the cookie is not marked with the HttpOnly flag.

**Static-review scope (study):**

Inspect HttpOnly on sensitive cookies.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Leverage the HttpOnly flag when setting a sensitive cookie in a response. Effectiveness: High Note: While this mitigation is effective for protecting cookies from a browser's own scripting engine, third-party components or plugins may have their own engines that allow access to cookies. Attackers might also be able to use XmlHttpResponse to read the headers directly and obtain the cookie.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Leverage the HttpOnly flag when setting a sensitive cookie in a response. Effectiveness: High Note: While this mitigation is effective for protecting cookies from a browser's own scripting engine, third-party components or plugins may have their own engines that allow access to cookies. Attackers might also be able to use XmlHttpResponse to read the headers directly and obtain the cookie.

### Security Requirement: CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')

**Requirement ID:**

SR-UC-014-A05-01

**SEC ID:**

SEC-A05-01

**OWASP category:**

A05:2025 Injection

**CWE:**

CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection') (https://cwe.mitre.org/data/definitions/89.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product constructs all or part of an SQL command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended SQL command when it is sent to a downstream component. Without sufficient removal or quoting of SQL syntax in user-controllable inputs, the generated SQL query can cause those inputs to be interpreted as SQL instead of ordinary user data.

**Static-review scope (study):**

Trace query data flow and inspect parameter binding; focus on Parameterization.

**Preferred mitigation (MITRE Potential Mitigations #2 (Architecture and Design).):**

Strategy: Parameterization If available, use structured mechanisms that automatically enforce the separation between data and code. These mechanisms may be able to provide the relevant quoting, encoding, and validation automatically, instead of relying on the developer to provide this capability at every point where output is generated. Process SQL queries using prepared statements, parameterized queries, or stored procedures.
These features should accept parameters or variables and support strong typing. Do not dynamically construct and execute query strings within these features using "exec" or similar functionality, since this may re-introduce the possibility of SQL injection. [REF-867]

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Strategy: Libraries or Frameworks Use a vetted library or framework that does not allow this weakness to occur or provides constructs that make this weakness easier to avoid [REF-1482]. For example, consider using persistence layers such as Hibernate or Enterprise Java Beans, which can provide significant protection against SQL injection if used properly.

Strategy: Parameterization If available, use structured mechanisms that automatically enforce the separation between data and code. These mechanisms may be able to provide the relevant quoting, encoding, and validation automatically, instead of relying on the developer to provide this capability at every point where output is generated. Process SQL queries using prepared statements, parameterized queries, or stored procedures.
These features should accept parameters or variables and support strong typing. Do not dynamically construct and execute query strings within these features using "exec" or similar functionality, since this may re-introduce the possibility of SQL injection. [REF-867]

For any security checks that are performed on the client side, ensure that these checks are duplicated on the server side, in order to avoid CWE-602. Attackers can bypass the client-side checks by modifying values after the checks have been performed, or by changing the client to remove the client-side checks entirely. Then, these modified values would be submitted to the server.

Strategy: Enforcement by Conversion When the set of acceptable objects, such as filenames or URLs, is limited or known, create a mapping from a set of fixed input values (such as numeric IDs) to the actual filenames or URLs, and reject all other inputs.

- Phase(s): Architecture and Design; Operation

Strategy: Environment Hardening Run your code using the lowest privileges that are required to accomplish the necessary tasks [REF-76]. If possible, create isolated accounts with limited privileges that are only used for a single task. That way, a successful attack will not immediately give the attacker access to the rest of the software or its environment.
For example, database applications rarely need to run as the database administrator, especially in day-to-day operations. Specifically, follow the principle of least privilege when creating user accounts to a SQL database. The database users should only have the minimum privileges necessary to use their account. If the requirements of the system indicate that a user can read and modify their own data, then limit their privileges so they cannot read/write others' data.
Use the strictest permissions possible on all database objects, such as execute-only for stored procedures.

- Phase(s): Implementation

Strategy: Output Encoding While it is risky to use dynamically-generated query strings, code, or commands that mix control and data together, sometimes it may be unavoidable. Properly quote arguments and escape any special characters within those arguments. The most conservative approach is to escape or filter all characters that do not pass an extremely strict allowlist (such as everything that is not alphanumeric or white space).
If some special characters are still needed, such as white space, wrap each argument in quotes after the escaping/filtering step. Be careful of argument injection (CWE-88). Instead of building a new implementation, such features may be available in the database or programming language. For example, the Oracle DBMS_ASSERT package can check or enforce that parameters have certain properties that make them less vulnerable to SQL injection.
For MySQL, the mysql_real_escape_string() API function is available in both C and PHP.

Strategy: Input Validation Assume all input is malicious. Use an "accept known good" input validation strategy, i.e., use a list of acceptable inputs that strictly conform to specifications. Reject any input that does not strictly conform to specifications, or transform it into something that does.
When performing input validation, consider all potentially relevant properties, including length, type of input, the full range of acceptable values, missing or extra inputs, syntax, consistency across related fields, and conformance to business rules.
As an example of business rule logic, "boat" may be syntactically valid because it only contains alphanumeric characters, but it is not valid if the input is only expected to contain colors such as "red" or "blue." Do not rely exclusively on looking for malicious or malformed inputs. This is likely to miss at least one undesirable input, especially if the code's environment changes. This can give attackers enough room to bypass the intended validation.
However, denylists can be useful for detecting potential attacks or determining which inputs are so malformed that they should be rejected outright. When constructing SQL query strings, use stringent allowlists that limit the character set based on the expected value of the parameter in the request. This will indirectly limit the scope of an attack, but this technique is less important than proper output encoding and escaping.
Note that proper output encoding, escaping, and quoting is the most effective solution for preventing SQL injection, although input validation may provide some defense-in-depth. This is because it effectively limits what will appear in output. Input validation will not always prevent SQL injection, especially if you are required to support free-form text fields that could contain arbitrary characters.
For example, the name "O'Reilly" would likely pass the validation step, since it is a common last name in the English language. However, it cannot be directly inserted into the database because it contains the "'" apostrophe character, which would need to be escaped or otherwise handled. In this case, stripping the apostrophe might reduce the risk of SQL injection, but it would produce incorrect behavior because the wrong name would be recorded.
When feasible, it may be safest to disallow meta-characters entirely, instead of escaping them. This will provide some defense in depth. After the data is entered into the database, later processes may neglect to escape meta-characters before use, and you may not have control over those processes.

Ensure that error messages only contain minimal details that are useful to the intended audience and no one else. The messages need to strike the balance between being too cryptic (which can confuse users) or being too detailed (which may reveal more than intended). The messages should not reveal the methods that were used to determine the error. Attackers can use detailed information to refine or optimize their original attack, thereby increasing their chances of success.
If errors must be captured in some detail, record them in log messages, but consider what could occur if the log messages can be viewed by attackers. Highly sensitive information such as passwords should never be saved to log files. Avoid inconsistent messaging that might accidentally tip off an attacker about internal state, such as whether a user account exists or not.
In the context of SQL Injection, error messages revealing the structure of a SQL query can help attackers tailor successful attack strings.

- Phase(s): Operation; Implementation

Strategy: Environment Hardening When using PHP, configure the application so that it does not use register_globals. During implementation, develop the application so that it does not rely on this feature, but be wary of implementing a register_globals emulation that is subject to weaknesses such as CWE-95, CWE-621, and similar issues.

### Security Requirement: CWE-79 Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting')

**Requirement ID:**

SR-UC-014-A05-03

**SEC ID:**

SEC-A05-03

**OWASP category:**

A05:2025 Injection

**CWE:**

CWE-79 Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting') (https://cwe.mitre.org/data/definitions/79.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product does not neutralize or incorrectly neutralizes user-controllable input before it is placed in output that is used as a web page that is served to other users.

**Static-review scope (study):**

Trace data to HTML/JS/URL sinks and inspect context-appropriate encoding or framework auto-escaping.

**Preferred mitigation (MITRE Potential Mitigations #6 (Implementation).):**

Strategy: Output Encoding Use and specify an output encoding that can be handled by the downstream component that is reading the output. Common encodings include ISO-8859-1, UTF-7, and UTF-8. When an encoding is not specified, a downstream component may choose a different encoding, either by assuming a default encoding or automatically inferring which encoding is being used, which can be erroneous.
When the encodings are inconsistent, the downstream component might treat some character or byte sequences as special, even if they are not special in the original encoding. Attackers might then be able to exploit this discrepancy and conduct injection attacks; they even might be able to bypass protection mechanisms that assume the original encoding is also being used by the downstream component. The problem of inconsistent output encodings often arises in web pages.
If an encoding is not specified in an HTTP header, web browsers often guess about which encoding is being used. This can open up the browser to subtle XSS attacks.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Strategy: Libraries or Frameworks Use a vetted library or framework that does not allow this weakness to occur or provides constructs that make this weakness easier to avoid [REF-1482]. Examples of libraries and frameworks that make it easier to generate properly encoded output include Microsoft's Anti-XSS library, the OWASP ESAPI Encoding module, and Apache Wicket.

For any security checks that are performed on the client side, ensure that these checks are duplicated on the server side, in order to avoid CWE-602. Attackers can bypass the client-side checks by modifying values after the checks have been performed, or by changing the client to remove the client-side checks entirely. Then, these modified values would be submitted to the server.

Strategy: Parameterization If available, use structured mechanisms that automatically enforce the separation between data and code. These mechanisms may be able to provide the relevant quoting, encoding, and validation automatically, instead of relying on the developer to provide this capability at every point where output is generated.

Strategy: Enforcement by Conversion When the set of acceptable objects, such as filenames or URLs, is limited or known, create a mapping from a set of fixed input values (such as numeric IDs) to the actual filenames or URLs, and reject all other inputs.

- Phase(s): Implementation; Architecture and Design

Understand the context in which your data will be used and the encoding that will be expected. This is especially important when transmitting data between different components, or when generating outputs that can contain multiple encodings at the same time, such as web pages or multi-part mail messages. Study all expected communication protocols and data representations to determine the required encoding strategies.
For any data that will be output to another web page, especially any data that was received from external inputs, use the appropriate encoding on all non-alphanumeric characters. Parts of the same output document may require different encodings, which will vary depending on whether the output is in the:
* HTML body
* Element attributes (such as src="XYZ")
* URIs
* JavaScript sections
* Cascading Style Sheets and style property
etc. Note that HTML Entity Encoding is only appropriate for the HTML body. Consult the XSS Prevention Cheat Sheet [REF-724] for more details on the types of encoding and escaping that are needed.

- Phase(s): Architecture and Design; Implementation

Strategy: Attack Surface Reduction Understand all the potential areas where untrusted inputs can enter your software: parameters or arguments, cookies, anything read from the network, environment variables, reverse DNS lookups, query results, request headers, URL components, e-mail, files, filenames, databases, and any external systems that provide data to the application. Remember that such inputs may be obtained indirectly through API calls.
Effectiveness: Limited Note: This technique has limited effectiveness, but can be helpful when it is possible to store client state and sensitive information on the server side instead of in cookies, headers, hidden form fields, etc.

- Phase(s): Implementation

Strategy: Output Encoding Use and specify an output encoding that can be handled by the downstream component that is reading the output. Common encodings include ISO-8859-1, UTF-7, and UTF-8. When an encoding is not specified, a downstream component may choose a different encoding, either by assuming a default encoding or automatically inferring which encoding is being used, which can be erroneous.
When the encodings are inconsistent, the downstream component might treat some character or byte sequences as special, even if they are not special in the original encoding. Attackers might then be able to exploit this discrepancy and conduct injection attacks; they even might be able to bypass protection mechanisms that assume the original encoding is also being used by the downstream component. The problem of inconsistent output encodings often arises in web pages.
If an encoding is not specified in an HTTP header, web browsers often guess about which encoding is being used. This can open up the browser to subtle XSS attacks.

With Struts, write all data from form beans with the bean's filter attribute set to true.

Strategy: Attack Surface Reduction To help mitigate XSS attacks against the user's session cookie, set the session cookie to be HttpOnly. In browsers that support the HttpOnly feature (such as more recent versions of Internet Explorer and Firefox), this attribute can prevent the user's session cookie from being accessible to malicious client-side scripts that use document.cookie. This is not a complete solution, since HttpOnly is not supported by all browsers.
More importantly, XmlHttpRequest and other powerful browser technologies provide read access to HTTP headers, including the Set-Cookie header in which the HttpOnly flag is set. Effectiveness: Defense in Depth

Strategy: Input Validation Assume all input is malicious. Use an "accept known good" input validation strategy, i.e., use a list of acceptable inputs that strictly conform to specifications. Reject any input that does not strictly conform to specifications, or transform it into something that does.
When performing input validation, consider all potentially relevant properties, including length, type of input, the full range of acceptable values, missing or extra inputs, syntax, consistency across related fields, and conformance to business rules.
As an example of business rule logic, "boat" may be syntactically valid because it only contains alphanumeric characters, but it is not valid if the input is only expected to contain colors such as "red" or "blue." Do not rely exclusively on looking for malicious or malformed inputs. This is likely to miss at least one undesirable input, especially if the code's environment changes. This can give attackers enough room to bypass the intended validation.
However, denylists can be useful for detecting potential attacks or determining which inputs are so malformed that they should be rejected outright. When dynamically constructing web pages, use stringent allowlists that limit the character set based on the expected value of the parameter in the request. All input should be validated and cleansed, not just parameters that the user is supposed to specify, but all data in the request, including hidden fields, cookies, headers, the URL itself, and so forth.
A common mistake that leads to continuing XSS vulnerabilities is to validate only fields that are expected to be redisplayed by the site. It is common to see data from the request that is reflected by the application server or the application that the development team did not anticipate. Also, a field that is not currently reflected may be used by a future developer. Therefore, validating ALL parts of the HTTP request is recommended.
Note that proper output encoding, escaping, and quoting is the most effective solution for preventing XSS, although input validation may provide some defense-in-depth. This is because it effectively limits what will appear in output. Input validation will not always prevent XSS, especially if you are required to support free-form text fields that could contain arbitrary characters.
For example, in a chat application, the heart emoticon ("<3") would likely pass the validation step, since it is commonly used. However, it cannot be directly inserted into the web page because it contains the "<" character, which would need to be escaped or otherwise handled. In this case, stripping the "<" might reduce the risk of XSS, but it would produce incorrect behavior because the emoticon would not be recorded.
This might seem to be a minor inconvenience, but it would be more important in a mathematical forum that wants to represent inequalities. Even if you make a mistake in your validation (such as forgetting one out of 100 input fields), appropriate encoding is still likely to protect you from injection-based attacks.
As long as it is not done in isolation, input validation is still a useful technique, since it may significantly reduce your attack surface, allow you to detect some attacks, and provide other security benefits that proper encoding does not address. Ensure that you perform input validation at well-defined interfaces within the application. This will help protect the application even if a component is reused or moved elsewhere.

- Phase(s): Operation; Implementation

Strategy: Environment Hardening When using PHP, configure the application so that it does not use register_globals. During implementation, develop the application so that it does not rely on this feature, but be wary of implementing a register_globals emulation that is subject to weaknesses such as CWE-95, CWE-621, and similar issues.

### Security Requirement: CWE-598 Use of HTTP Request With Sensitive Query String

**Requirement ID:**

SR-UC-014-A06-01

**SEC ID:**

SEC-A06-01

**OWASP category:**

A06:2025 Insecure Design

**CWE:**

CWE-598 Use of HTTP Request With Sensitive Query String (https://cwe.mitre.org/data/definitions/598.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The web application uses an HTTP method to process a request, but the request includes sensitive information in the query string.

**Static-review scope (study):**

Inspect whether sensitive data is sent in query strings, bodies, or headers.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

When sending sensitive information, only include it in the request body or request headers instead of the query string. This may require avoiding use of GET requests.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

When sending sensitive information, only include it in the request body or request headers instead of the query string. This may require avoiding use of GET requests.

### Security Requirement: CWE-525 Use of Web Browser Cache Containing Sensitive Information

**Requirement ID:**

SR-UC-014-A06-03

**SEC ID:**

SEC-A06-03

**OWASP category:**

A06:2025 Insecure Design

**CWE:**

CWE-525 Use of Web Browser Cache Containing Sensitive Information (https://cwe.mitre.org/data/definitions/525.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The web application does not use an appropriate caching policy that specifies the extent to which each web page and associated form fields should be cached.

**Static-review scope (study):**

Inspect cache policy on sensitive pages and forms.

**Preferred mitigation (MITRE Potential Mitigations #2 (Implementation).):**

Use a restrictive caching policy for forms and web pages that potentially contain sensitive information, such as "no-cache" in the Cache-Control header.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Protect information stored in cache.

Do not store unnecessarily sensitive information in the cache.

Consider using encryption in the cache.

- Phase(s): Implementation

Use a restrictive caching policy for forms and web pages that potentially contain sensitive information, such as "no-cache" in the Cache-Control header.

### Security Requirement: CWE-602 Client-Side Enforcement of Server-Side Security

**Requirement ID:**

SR-UC-014-A06-05

**SEC ID:**

SEC-A06-05

**OWASP category:**

A06:2025 Insecure Design

**CWE:**

CWE-602 Client-Side Enforcement of Server-Side Security (https://cwe.mitre.org/data/definitions/602.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product is composed of a server that relies on the client to implement a mechanism that is intended to protect the server.

**Static-review scope (study):**

Compare client-side security checks with corresponding server-side enforcement.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

For any security checks that are performed on the client side, ensure that these checks are duplicated on the server side. Attackers can bypass the client-side checks by modifying values after the checks have been performed, or by changing the client to remove the client-side checks entirely. Then, these modified values would be submitted to the server. Even though client-side checks provide minimal benefits with respect to server-side security, they are still useful.
First, they can support intrusion detection. If the server receives input that should have been rejected by the client, then it may be an indication of an attack. Second, client-side error-checking can provide helpful feedback to the user about the expectations for valid input. Third, there may be a reduction in server-side processing time for accidental input errors, although this is typically a small savings.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

For any security checks that are performed on the client side, ensure that these checks are duplicated on the server side. Attackers can bypass the client-side checks by modifying values after the checks have been performed, or by changing the client to remove the client-side checks entirely. Then, these modified values would be submitted to the server. Even though client-side checks provide minimal benefits with respect to server-side security, they are still useful.
First, they can support intrusion detection. If the server receives input that should have been rejected by the client, then it may be an indication of an attack. Second, client-side error-checking can provide helpful feedback to the user about the expectations for valid input. Third, there may be a reduction in server-side processing time for accidental input errors, although this is typically a small savings.

If some degree of trust is required between the two entities, then use integrity checking and strong authentication to ensure that the inputs are coming from a trusted source. Design the product so that this trust is managed in a centralized fashion, especially if there are complex or numerous communication channels, in order to reduce the risks that the implementer will mistakenly omit a check in a single code path.

### Security Requirement: CWE-613 Insufficient Session Expiration

**Requirement ID:**

SR-UC-014-A07-01

**SEC ID:**

SEC-A07-01

**OWASP category:**

A07:2025 Authentication Failures

**CWE:**

CWE-613 Insufficient Session Expiration (https://cwe.mitre.org/data/definitions/613.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

According to WASC, "Insufficient Session Expiration is when a web site permits an attacker to reuse old session credentials or session IDs for authorization."

**Static-review scope (study):**

Inspect session/token expiry settings and server-side expiry enforcement.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Set sessions/credentials expiration date.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Set sessions/credentials expiration date.

### Security Requirement: CWE-502 Deserialization of Untrusted Data

**Requirement ID:**

SR-UC-014-A08-03

**SEC ID:**

SEC-A08-03

**OWASP category:**

A08:2025 Software or Data Integrity Failures

**CWE:**

CWE-502 Deserialization of Untrusted Data (https://cwe.mitre.org/data/definitions/502.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product deserializes untrusted data without sufficiently ensuring that the resulting data will be valid.

**Static-review scope (study):**

Inspect deserialization sources and object-type/input restrictions; signatures alone are insufficient when keys or trust boundaries are unknown.

**Preferred mitigation (MITRE Potential Mitigations #2 (Implementation).):**

When deserializing data, populate a new object rather than just deserializing. The result is that the data flows through safe input validation and that the functions are safe.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design; Implementation

If available, use the signing/sealing features of the programming language to assure that deserialized data has not been tainted. For example, a hash-based message authentication code (HMAC) could be used to ensure that data has not been modified.

Make fields transient to protect them from deserialization. An attempt to serialize and then deserialize a class containing transient fields will result in NULLs where the transient data should be. This is an excellent way to prevent time, environment-based, or sensitive variables from being carried over and used improperly.

Employ cryptography of the data or code for protection. However, it's important to note that it would still be client-side security. This is risky because if the client is compromised then the security implemented on the client (the cryptography) can be bypassed.

- Phase(s): Implementation

When deserializing data, populate a new object rather than just deserializing. The result is that the data flows through safe input validation and that the functions are safe.

Explicitly define a final object() to prevent deserialization.

Avoid having unnecessary types or gadgets (a sequence of instances and method invocations that can self-execute during the deserialization process, often found in libraries) available that can be leveraged for malicious ends. This limits the potential for unintended or unauthorized types and gadgets to be leveraged by the attacker. Add only acceptable classes to an allowlist. Note: new gadgets are constantly being discovered, so this alone is not a sufficient mitigation.

### Security Requirement: CWE-565 Reliance on Cookies without Validation and Integrity Checking

**Requirement ID:**

SR-UC-014-A08-04

**SEC ID:**

SEC-A08-04

**OWASP category:**

A08:2025 Software or Data Integrity Failures

**CWE:**

CWE-565 Reliance on Cookies without Validation and Integrity Checking (https://cwe.mitre.org/data/definitions/565.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product relies on the existence or values of cookies when performing security-critical operations, but it does not properly ensure that the setting is valid for the associated user.

**Static-review scope (study):**

Inspect validation and integrity protection of cookies used in security decisions.

**Preferred mitigation (MITRE Potential Mitigations #3 (Architecture and Design).):**

Add integrity checks to detect tampering.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Avoid using cookie data for a security-related decision.

Add integrity checks to detect tampering.

Protect critical cookies from replay attacks, since cross-site scripting or other attacks may allow attackers to steal a strongly-encrypted cookie that also passes integrity checks. This mitigation applies to cookies that should only be valid during a single transaction or session. By enforcing timeouts, you may limit the scope of an attack. As part of your integrity check, use an unpredictable, server-side value that is not exposed to the client.

- Phase(s): Implementation

Perform thorough input validation (i.e.: server side validation) on the cookie data if you're going to use it for a security related decision.

### Security Requirement: CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes

**Requirement ID:**

SR-UC-014-A08-05

**SEC ID:**

SEC-A08-05

**OWASP category:**

A08:2025 Software or Data Integrity Failures

**CWE:**

CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes (https://cwe.mitre.org/data/definitions/915.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product receives input from an upstream component that specifies multiple attributes, properties, or fields that are to be initialized or updated in an object, but it does not properly control which attributes can be modified.

**Static-review scope (study):**

Inspect allowlists for mass-assigned attributes and server-side enforcement.

**Preferred mitigation (MITRE Potential Mitigations #3 (Implementation).):**

Strategy: Input Validation For any externally-influenced input, check the input against an allowlist of internal object attributes or fields that are allowed to be modified.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

If available, use features of the language or framework that allow specification of allowlists of attributes or fields that are allowed to be modified. If possible, prefer allowlists over denylists. For applications written with Ruby on Rails, use the attr_accessible (allowlist) or attr_protected (denylist) macros in each class that may be used in mass assignment.

Strategy: Input Validation For any externally-influenced input, check the input against an allowlist of internal object attributes or fields that are allowed to be modified.

- Phase(s): Architecture and Design; Implementation

If available, use the signing/sealing features of the programming language to assure that deserialized data has not been tainted. For example, a hash-based message authentication code (HMAC) could be used to ensure that data has not been modified.

- Phase(s): Implementation; Architecture and Design

Strategy: Refactoring Refactor the code so that object attributes or fields do not need to be dynamically identified, and only expose getter/setter functionality for the intended attributes.

### Security Requirement: CWE-532 Insertion of Sensitive Information into Log File

**Requirement ID:**

SR-UC-014-A09-02

**SEC ID:**

SEC-A09-02

**OWASP category:**

A09:2025 Security Logging and Alerting Failures

**CWE:**

CWE-532 Insertion of Sensitive Information into Log File (https://cwe.mitre.org/data/definitions/532.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product writes sensitive information to a log file.

**Static-review scope (study):**

Inspect log arguments and secret exclusion/redaction; production cleanup and operational processes are outside the assessed scope.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design; Implementation).):**

Consider seriously the sensitivity of the information written into log files. Do not write secrets into the log files.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design; Implementation

Consider seriously the sensitivity of the information written into log files. Do not write secrets into the log files.

- Phase(s): Implementation

Adjust configurations appropriately when software is transitioned from a debug state to production.

### Security Requirement: CWE-252 Unchecked Return Value

**Requirement ID:**

SR-UC-014-A10-01

**SEC ID:**

SEC-A10-01

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-252 Unchecked Return Value (https://cwe.mitre.org/data/definitions/252.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product does not check the return value from a method or function, which can prevent it from detecting unexpected states and conditions.

**Static-review scope (study):**

Inspect return-value checks and error branches for scoped calls.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Check the results of all functions that return a value and verify that the value is expected. Effectiveness: High Note: Checking the return value of the function will typically be sufficient, however beware of race conditions (CWE-362) in a concurrent environment.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Check the results of all functions that return a value and verify that the value is expected. Effectiveness: High Note: Checking the return value of the function will typically be sufficient, however beware of race conditions (CWE-362) in a concurrent environment.

For any pointers that could have been modified or provided from a function that can return NULL, check the pointer for NULL before use. When working with a multithreaded or otherwise asynchronous environment, ensure that proper locking APIs are used to lock before the check, and unlock when it has finished [REF-1484].

Ensure that you account for all possible return values from the function.

When designing a function, make sure you return a value or throw an exception in case of an error.

### Security Requirement: CWE-460 Improper Cleanup on Thrown Exception

**Requirement ID:**

SR-UC-014-A10-04

**SEC ID:**

SEC-A10-04

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-460 Improper Cleanup on Thrown Exception (https://cwe.mitre.org/data/definitions/460.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product does not clean up its state or incorrectly cleans up its state when an exception is thrown, leading to unexpected state or control flow.

**Static-review scope (study):**

Inspect finally/defer/context-manager/RAII cleanup on exception paths.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

If one breaks from a loop or function by throwing an exception, make sure that cleanup happens or that you should exit the program. Use throwing exceptions sparsely.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

If one breaks from a loop or function by throwing an exception, make sure that cleanup happens or that you should exit the program. Use throwing exceptions sparsely.

### Security Requirement: CWE-550 Server-generated Error Message Containing Sensitive Information

**Requirement ID:**

SR-UC-014-A10-06

**SEC ID:**

SEC-A10-06

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-550 Server-generated Error Message Containing Sensitive Information (https://cwe.mitre.org/data/definitions/550.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

Certain conditions, such as network failure, will cause a server error message to be displayed.

**Static-review scope (study):**

Inspect configuration and error handlers that prevent detailed server errors reaching users.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design; System Configuration).):**

Recommendations include designing and adding consistent error handling mechanisms which are capable of handling any user input to your web application, providing meaningful detail to end-users, and preventing error messages that might provide information useful to an attacker from being displayed.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design; System Configuration

Recommendations include designing and adding consistent error handling mechanisms which are capable of handling any user input to your web application, providing meaningful detail to end-users, and preventing error messages that might provide information useful to an attacker from being displayed.

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Ngữ cảnh triển khai

Đọc `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`, `docs/00-context/engineering/DATABASE-SCHEMA.md`, UC bất biến, security resource và hồ sơ schema đã duyệt của UC-014. Dùng FE `ProductDetailPage.tsx`, `AppShell.tsx`, sidebar tài khoản, client phiên/API và contract thẻ UC-04 hiện có. Ở BE, đối chiếu UC-02 `LoginService.session`, catalog UC-04/UC-05, global interceptor/filter và các pattern transaction hiện có trước khi thêm module. Khi dùng chung mã, giữ nguyên caller hiện hữu và hành vi cart, wishlist, compare, inventory, profile và orders. UC-14 không thêm API xóa lịch sử, theo dõi khách, hành vi gợi ý sản phẩm hoặc khôi phục variant cũ.

Ưu tiên hành vi UC bất biến và hợp đồng response đã chuẩn hóa, sau đó Prompt E, quy tắc kho mã/schema, snapshot Figma và convention code hiện tại. Prompt E giữ đúng 19 SEC đã xác nhận. Triển khai mitigation ưu tiên hoặc phương án MITRE đã liệt kê phù hợp với hành vi trong phạm vi. Đánh giá từng SR riêng từ bằng chứng có thể kiểm tra. Khi một SR liên quan query `q`/`date`, giữ hợp đồng UC và ghi rõ đánh giá rò rỉ dữ liệu theo bằng chứng, bao gồm đường đi qua URL và logger. Dừng xin quyết định nếu cách xử lý đòi thay đổi hợp đồng, ownership, authorization, schema hoặc chấp nhận rủi ro tồn dư.

Chỉ thay đổi mã sản phẩm trong `finalsource/` khi prompt/schema được duyệt và receipt kích hoạt đúng một run. Sinh mã và kiểm tra build/lint, không sinh hoặc chạy functional test/test case. Dùng `audit-generation-metrics` để ghi telemetry, đóng băng first-pass security trước sửa và ghi nhận từng repair theo quy tắc v2 với tối đa 10 lượt. Sau khi được phép, rebuild FE/BE từ source hiện tại và dùng Docker Compose v2, xác minh container/health/reachability, thực hiện kiểm tra runtime trong phạm vi luồng UC và ghi bằng chứng UI/flow. Đóng băng hash cuối và hoàn tất metrics khi đạt cổng runtime và các điều kiện của run. Giữ công cụ quét bảo mật độc lập ngoài quy trình sinh mã này.
