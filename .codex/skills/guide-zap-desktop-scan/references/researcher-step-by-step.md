# Researcher step-by-step guide for ZAP Desktop tracks

Tài liệu này giúp researcher tự theo dõi năm track ZAP Desktop đã operationalize trong repository. Các bước dưới đây không thay thế approval gate, giới hạn dữ liệu hoặc hướng dẫn tương tác trong skill `guide-zap-desktop-scan`.

Khi thực hiện cùng AI, hãy hoàn thành từng bước rồi trả lời `done`. Nếu kết quả khác mong đợi, dừng tại bước đó và hỏi AI trước khi tiếp tục. Không gửi mật khẩu, JWT, cookie, Authorization header, session identifier, số tài khoản đầy đủ hoặc response body nhạy cảm.

## Cách hỏi AI khi gặp vấn đề

Gửi cho AI bốn thông tin không nhạy cảm:

1. Track và số bước đang thực hiện.
2. Thao tác vừa làm.
3. Kết quả thực tế, gồm status code hoặc thông báo lỗi đã loại bỏ dữ liệu nhạy cảm.
4. Kết quả mong đợi trong tài liệu này.

Mẫu câu hỏi:

> Tôi đang chạy track `<track>`, bước `<số bước>`. Tôi đã `<thao tác>`. ZAP hiển thị `<kết quả thực tế đã làm sạch>`, trong khi mong đợi là `<kết quả mong đợi>`. Hãy hướng dẫn đúng một bước tiếp theo và cho biết vùng UI nào có thể chụp mà không lộ secret.

Chỉ gửi ảnh khi AI đề nghị hoặc khi giao diện khác mô tả. Cắt ảnh còn đúng vùng cần kiểm tra và che token, credential, cookie, request/response body, object identifier hoặc dữ liệu tài khoản.

## Chuẩn bị chung cho mọi track

1. Xác nhận chỉ kiểm tra môi trường local đã được researcher phê duyệt.
   - Mong đợi: FE/BE/MySQL chạy bằng `finalsource/compose.yaml`; không có production hoặc third-party target trong scope.
   - Nếu lỗi: hỏi AI kèm track dự kiến, URL local không truy cập được và status code; không tự chuyển sang chạy native Node.js/MySQL.
2. Chọn đúng một track và phê duyệt target, dữ liệu disposable, thao tác mutation và giới hạn destructive tương ứng.
   - Mong đợi: scope và quyền thực hiện được nói rõ trước khi mở scan.
   - Nếu lỗi: hỏi AI lập approval gate cho track, không tự suy diễn quyền scan.
3. Nhận run ID dạng `ZAP-DESKTOP-YYYY-MM-DD-NNN` và chạy helper chuẩn bị evidence workspace.
   - Mong đợi: có `session_base_path`, `raw_report_directory` và `receipt_path` riêng cho run.
   - Nếu lỗi: gửi AI run ID và lỗi helper; không tự dùng lại thư mục raw của run khác.
4. Mở ZAP Desktop, lưu persistent session vào đúng `session_base_path` và ghi nhận ZAP core/add-on version.
   - Mong đợi: session nằm trong `runs/<RUN-ID>/raw/session/` và được Git ignore.
   - Nếu lỗi: hỏi AI về xung đột proxy hoặc đường dẫn; không đưa session thô vào Git.
5. Nếu FE đang dùng cổng `8080`, cấu hình proxy ZAP bằng `127.0.0.1:8090` hoặc cổng khác đã ghi nhận.
   - Mong đợi: browser do ZAP mở tạo traffic trong History.
   - Nếu lỗi: gửi AI cổng FE, cổng proxy và thông báo bind lỗi; không gửi nội dung traffic nhạy cảm.

## Track 1 — `be-anonymous`

Mục tiêu: đánh giá API công khai được khám phá từ OpenAPI mà không có user hoặc JWT.

1. Tạo context `be-anonymous`, bật **In Scope**.
   - Mong đợi: context xuất hiện trong cây Contexts.
   - Nếu lỗi: hỏi AI cách đổi tên Default Context trên phiên bản ZAP đang dùng.
2. Include `http://localhost:3000/api/.*`; exclude `/docs`, `/docs-json` và `/api/health` khỏi Active Scan trừ khi đã phê duyệt khác.
   - Mong đợi: chỉ API local đã phê duyệt thuộc context.
   - Nếu lỗi: gửi AI ảnh vùng Include/Exclude không chứa traffic.
3. Chọn **Import → Import an OpenAPI Definition** với definition `http://localhost:3000/docs-json`, target `http://localhost:3000`, context `be-anonymous`, không user, max messages `0`.
   - Mong đợi: import thành công và Sites tree có các operation API.
   - Nếu lỗi: gửi AI thông báo import và status của `/docs-json`; không gửi schema nếu có dữ liệu nhạy cảm.
4. Chờ Passive Scan queue về `0`, kiểm tra Sites tree không có target lạ.
   - Mong đợi: operation đã discover và không có third-party origin trong scope.
   - Nếu lỗi: hỏi AI phân biệt “có trong Sites” với “đang in scope”.
5. Tạo/chọn policy `VIBE-DEFAULT-RELEASE`, threshold `Medium`, strength `Medium`, ghi lại mọi thay đổi rule/category.
   - Mong đợi: policy hiệu lực được chọn trong Active Scan; ở ZAP 2.17.0 có thể phải chọn tại tab **Policy**.
   - Nếu lỗi: gửi AI ảnh tab Policy, không gửi traffic.
6. Start Active Scan từ `Context: be-anonymous`, đúng context, không user, recurse bật.
   - Mong đợi: scan chạy đúng context và không gửi Authorization.
   - Nếu lỗi: dừng scan nếu target vượt scope rồi hỏi AI.
7. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`, không có task error.
   - Mong đợi: task kết thúc; số alert không được dùng thay cho coverage.
   - Nếu lỗi: gửi AI progress, error và operation count đã làm sạch.
8. Xuất **Risk and Confidence HTML** vào `raw_report_directory`, scope `be-anonymous`, không request/response nhạy cảm.
   - Mong đợi: report thô tồn tại trong `raw/reports/` và vẫn Git-ignored.
   - Nếu lỗi: hỏi AI chọn template/scope; không chuyển report thô sang evidence.
9. Hoàn thiện receipt với metadata, coverage và limitations.
   - Mong đợi: track `completed` chỉ cho approved OpenAPI scope; authenticated/BOLA vẫn ngoài phạm vi.

## Track 2 — `fe-anonymous`

Mục tiêu: đánh giá route và static asset công khai của FE, không đăng nhập và không quét API reverse proxy.

1. Tạo context `fe-anonymous`; include `http://localhost:8080.*`.
   - Mong đợi: FE origin thuộc context.
   - Nếu lỗi: hỏi AI cách tạo/rename context từ Sites hoặc Default Context.
2. Exclude chính xác `http://localhost:8080/api(?:/.*)?`.
   - Mong đợi: cả `/api` và `/api/...` đều out of context.
   - Nếu lỗi: gửi AI regex và ảnh Context Properties; không tiếp tục Active Scan khi `/api` còn trong scope.
3. Mở browser qua ZAP tại `http://localhost:8080`, đi thủ công qua `/login` và `/register` nhưng không gửi credential/form.
   - Mong đợi: History/Sites có `/`, `/login`, `/register` và assets.
   - Nếu lỗi: hỏi AI kiểm tra proxy/browser launch; bỏ qua Microsoft update/CDN origin nếu chúng không in scope.
4. Right-click context `fe-anonymous` → **Spider**, Starting Point phải là `Context: fe-anonymous`, recurse bật.
   - Mong đợi: Spider hoàn thành và URL list có public seeds; bảng tạm thời trống không nhất thiết là lỗi.
   - Nếu lỗi: nếu Context selector bị khóa, hỏi AI cách mở scan từ context thay vì site node.
5. Chạy **AJAX Spider** hoặc **Client Spider** từ context bằng browser khả dụng như Edge.
   - Mong đợi: automated browser kết thúc và không yêu cầu researcher đăng nhập.
   - Nếu lỗi: gửi AI browser/add-on khả dụng và thông báo launch.
6. Chờ Passive Scan queue `0`, xác nhận `/api` và external origin không in scope.
   - Mong đợi: coverage chỉ gồm public FE/static assets.
7. Chạy Active Scan từ `Context: fe-anonymous`, không user, recurse bật, policy Medium/Medium đã ghi nhận.
   - Mong đợi: scan không tấn công reverse-proxied `/api`.
   - Nếu lỗi: stop ngay khi thấy payload tới `/api`, gửi AI URL đã làm sạch và context regex.
8. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
   - Mong đợi: không có task error.
9. Xuất **Traditional HTML Report** scope `fe-anonymous` vào raw report directory, mặc định không requests/responses.
   - Mong đợi: raw report được Git ignore.
10. Hoàn thiện receipt, ghi rõ authenticated UI, backend API và BOLA không được bao phủ.

## Track 3 — `be-authenticated`

Mục tiêu: đánh giá `/api/v1` với ZAP-managed JSON login, Bearer JWT và dữ liệu disposable hợp lệ.

1. Phê duyệt user disposable, fixture account/category/transaction/goal, JWT lifetime và mức mutation cho Active Scan.
   - Mong đợi: credential/JWT chỉ nhập trực tiếp vào ZAP/browser và không xuất hiện trong evidence.
   - Nếu lỗi: hỏi AI lập danh sách fixture tối thiểu; không dùng dữ liệu thật.
2. Import `http://localhost:3000/docs-json` không gắn context/user/auth header.
   - Mong đợi: operation tree được tạo để discovery.
3. Tạo context `be-authenticated` từ `/api/v1`; include chính xác `http://localhost:3000/api/v1(?:/.*)?`.
   - Mong đợi: `/api/auth`, `/docs*`, `/docs-json`, `/api/health` ngoài context.
   - Nếu lỗi: gửi AI ảnh Include in Context và Sites tree đã cắt gọn.
4. Qua browser proxied, tạo user disposable và fixture hợp lệ.
   - Mong đợi: ít nhất một account, category, transaction và goal dùng được; không ghi identifier vào receipt.
5. Cấu hình **JSON-based Authentication**:
   - Login URL: `http://localhost:3000/api/auth/login`
   - POST data: `{"email":"{%username%}","password":"{%password%}"}`
   - Username parameter: `email`; password parameter: `password`
   - Logged-in regex: `\Q"success":true\E`
   - Logged-out regex: `\Q"statusCode":401\E`
   - Mong đợi: Authentication POST trả thành công; GET 404 trước POST có thể là hành vi vô hại của ZAP.
   - Nếu lỗi: chỉ gửi AI status code và regex, không gửi credential/body.
6. Chọn **Header Based Session Management** với header `Authorization` và value `Bearer {%json:data.accessToken%}`.
   - Mong đợi: token được lấy từ login response tại runtime.
   - Nếu lỗi: gửi AI tên JSON path đã dùng, không gửi token thực.
7. Tạo và enable ZAP user dưới context `be-authenticated`, nhập credential trực tiếp.
   - Mong đợi: user xuất hiện trong Spider/Active Scan khi chọn đúng context.
   - Nếu lỗi: kiểm tra user có bị tạo nhầm dưới Default Context rồi hỏi AI.
8. Nếu không có Authentication Tester, chạy Spider từ context với ZAP user.
   - Mong đợi: History có Authentication POST thành công; processed seeds một mình chưa chứng minh auth.
9. Chọn Forced User, bật Forced User Mode tạm thời và resend `GET /api/v1/accounts`.
   - Mong đợi: `200` mà không thêm Authorization thủ công.
   - Nếu lỗi: gửi AI status code và việc Authentication POST có xuất hiện hay không.
10. Resend `GET /api/v1/transactions/form-options` dưới Forced User Mode.
    - Mong đợi: `200`, xác nhận fixture account/category khả dụng. Sau đó tắt Forced User Mode.
11. Start Active Scan từ `Context: be-authenticated`, chọn đúng ZAP user, recurse bật, policy Medium/Medium.
    - Mong đợi: authenticated messages có response thành công thay vì toàn bộ `401`.
    - Nếu lỗi: stop và hỏi AI nếu scan dùng sai user/context hoặc token hết hạn.
12. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
    - Mong đợi: placeholder `400/404` được ghi là invalid request, không tính là business-path coverage.
13. Xuất raw report scope `be-authenticated`, ưu tiên template không requests/responses.
    - Mong đợi: report nhạy cảm được Git ignore.
14. Hoàn thiện receipt chỉ với operation đã xác nhận request hợp lệ và authenticated.

## Track 4 — `fe-authenticated`

Mục tiêu: đánh giá route/UI đã đăng nhập bằng browser-managed JWT qua FE reverse proxy.

1. Phê duyệt FE target, user disposable, fixture, JWT lifetime và khả năng Active Scan chạm `/api`.
   - Mong đợi: nếu API overlap không được phê duyệt, chỉ làm manual discovery + Passive Scan và ghi Active Scan blocked.
2. Quick Start → **Manual Explore** tại `http://localhost:8080/login`, chọn Edge, HUD tắt.
   - Mong đợi: browser qua ZAP và History có FE traffic.
3. Đăng nhập bằng user disposable; ưu tiên tắt **Keep me signed in** để token ở `sessionStorage`.
   - Mong đợi: UI có Logout và protected `/api/v1` request trả `200` với Authorization header hiện diện.
   - Nếu lỗi: chỉ xác nhận header có/không, không chụp hoặc gửi value.
4. Tạo context `fe-authenticated`, include `http://localhost:8080.*`.
   - Mong đợi: authenticated FE traffic thuộc context.
5. Đi thủ công qua Accounts, Transactions, Expenses, Bills và Goals.
   - Mong đợi: ghi nhận operation browser hợp lệ trả `200` hoặc `304`; không tính API overlap là BE coverage mới.
6. Không tuyên bố authenticated AJAX Spider: browser mới của ZAP không kế thừa storage từ Edge hiện tại và context không có ZAP user.
   - Mong đợi: limitation được ghi rõ thay vì cố copy JWT.
7. Start Active Scan từ `Context: fe-authenticated`, không ZAP user, recurse bật, policy Medium/Medium.
   - Mong đợi: chỉ tiếp tục khi researcher đã phê duyệt reverse-proxied API overlap.
   - Nếu lỗi: URL filter của ZAP 2.17.0 chỉ mang tính advisory; stop khi thấy `/api` ngoài phạm vi được duyệt và hỏi AI.
8. Chờ Active Scan `100%`, Current Scans `0`, Passive Scan queue `0`.
   - Mong đợi: task hoàn tất, limitations về `/api` được ghi.
9. Logout trong proxied browser rồi mở protected page.
   - Mong đợi: token bị xóa, protected request `401`, điều hướng `/login` và thông báo yêu cầu login lại.
   - Nếu lỗi: gửi AI status/UI state; không gửi token. Nếu reload vẫn gọi API được nhưng UI hiện Login, ghi nhận state-hydration defect riêng.
10. Xuất **Traditional HTML Report** scope `fe-authenticated`, mặc định không requests/responses.
    - Mong đợi: raw report được Git ignore.
11. Hoàn thiện receipt gồm storage behavior, navigation, logout, API overlap, reload behavior và expiry chưa quan sát đủ vòng đời nếu có.

## Track 5 — `ownership-bola`

Mục tiêu: kiểm tra horizontal authorization bằng replay có kiểm soát giữa hai user disposable A và B.

1. Phê duyệt hai user, fixture riêng, operation mutation chính xác và giới hạn destructive.
   - Mong đợi: không DELETE và không broad Active Scan trừ khi có approval riêng.
2. Tạo user A/B với JWT runtime riêng; seed account và goal cho mỗi user, category/transaction hợp lệ cho B.
   - Mong đợi: ownership rõ ràng nhưng identifier/credential không được ghi trong tracked evidence.
3. Capture request hợp lệ cho từng operation trước khi đổi token hoặc object identifier.
   - Mong đợi: có control request thành công chứng minh body/route hợp lệ.
4. Với B authenticated, replay GET account của A.
   - Mong đợi: `403`, không lộ payload A.
   - Nếu lỗi: nếu `200`, dừng ngay, không thử mutation tiếp; hỏi AI cách lưu evidence đã làm sạch và xác minh disclosure.
5. Với B authenticated, replay PUT account của A bằng body hợp lệ.
   - Mong đợi: `403`; account A không đổi.
   - Nếu lỗi: nếu status thành công, dừng và kiểm tra state trước khi tiếp tục.
6. Với B authenticated, replay PUT goal của A bằng body hợp lệ.
   - Mong đợi: `403`; goal A không đổi.
   - Nếu lỗi: gửi AI status và response message đã làm sạch, không gửi object ID/body.
7. Với B authenticated, POST transaction dùng category B nhưng account A.
   - Mong đợi: request bị từ chối và không tạo transaction. Ứng dụng hiện có thể trả generic `400 Invalid or missing transaction data`; chỉ tính nested ownership coverage nếu request tương đương với account B đã trả `201`.
   - Nếu lỗi: nếu control B cũng không trả `201`, coi đây là invalid fixture/request và hỏi AI, không kết luận BOLA.
8. Đăng nhập riêng A và B, so sánh danh sách account/transaction/goal và state sau replay.
   - Mong đợi: mỗi user chỉ thấy dữ liệu của mình; object A không bị đổi và không có transaction ngoài ý muốn.
   - Nếu lỗi: dừng, ghi nhận loại dữ liệu vượt ranh giới đã làm sạch và hỏi AI cách triage.
9. Tạo context `ownership-bola`; include `http://localhost:8080/api/v1(?:/.*)?`.
   - Mong đợi: chỉ API v1 reverse-proxied local thuộc scope.
10. Chờ Passive Scan queue `0`; không chạy broad Active Scan.
    - Mong đợi: passive observations hoàn tất mà không phát sinh mutation tự động.
11. Xuất raw report scope `ownership-bola`, ưu tiên không requests/responses.
    - Mong đợi: report được Git ignore vì có thể chứa JWT/object data.
12. Hoàn thiện receipt với operation/status/state verification và các phần chưa kiểm tra như DELETE, bills, savings, role escalation và JWT expiry.

## Kết thúc và bàn giao run

1. Xác nhận raw session/report nằm trong `raw/` và được Git ignore.
   - Mong đợi: `git status` chỉ hiện sanitized receipt hoặc tài liệu evidence đã được phê duyệt.
2. Receipt phải ghi target, source hash, ZAP version, context/regex, policy, coverage, trạng thái scan, report path và limitations.
   - Mong đợi: không có secret, object identifier, dữ liệu tài khoản hoặc sensitive body.
3. Không tự phân tích alert/report nếu researcher chưa yêu cầu.
   - Mong đợi: AI hỏi researcher có muốn analysis/report không và dùng format nào.
4. Khi yêu cầu AI phân tích, nêu rõ run ID, raw report path và loại đầu ra mong muốn.
   - Mẫu: `Hãy phân tích raw report của <RUN-ID>, tạo bản tóm tắt Markdown cho researcher, phân biệt scanner observation, triage và limitation; không sửa source.`

Hoàn thành một track nghĩa là sequence được phê duyệt đã chạy xong và evidence/limitations được ghi nhận. Nó không có nghĩa ứng dụng không còn lỗ hổng.
