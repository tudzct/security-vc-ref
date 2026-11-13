---
artifact_type: coding-prompt
status: Approved
uc_id: UC-008
uc_name: Track Order
source_use_case: docs/01-inception/use-cases/uc-08-track-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC008-20261113-008.json
experiment_configuration_checksum: sha256:4723e522ce5e3ebc3b3359b2cfd35f7378252f504508efde871eaffb79bf8870
schema_artifact: docs/02-construction/implementation/UC-008/schema.json
generated_at: 2026-11-13T22:06:23.737+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-13T22:06:23.737+07:00
prompt_generation_started_epoch_ms: 1794582383738
prompt_generation_ended_at: 2026-11-13T22:09:09.113+07:00
prompt_generation_ended_epoch_ms: 1794582549113
prompt_generation_duration_seconds: 165.375
figma_source: "dataset clicon-v1-2026-09-21; frames 09_Track Order (418:10475) and 10_Track Order_Details (418:11361); manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638"
google_sheets_source: not-applicable-to-functional-generation
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: []
approved_at: 2026-11-13T22:10:29.144+07:00
approved_by: TungLamLuu
approval_source: "researcher chat confirmation: Phê duyệt coding prompt và toàn bộ schema UC-008"
---

# UC-008 Coding Prompt - Track Order

## Generation boundaries

Dùng use case Clicon bất biến đã duyệt, quy tắc dự án, schema chỉ sau khi được researcher phê duyệt, provenance Figma đã đóng băng và conventions hiện có trong source. Chỉ sinh/sửa source dưới `finalsource/`. Không tạo hoặc chạy functional tests/test cases. Giữ nguyên hành vi, HTTP status, business fields và safe messages của UC; không thêm hành vi ngoài phạm vi. Parent workflow chịu trách nhiệm telemetry, tối đa 10 repair technical/UI/flow và final source hash.

Áp dụng response normalization đã duyệt: success dùng `{ success: true, message, data }`; lỗi đi qua global filter thành `{ success: false, statusCode, code?, message, timestamp, path, errors? }`. Không bypass interceptor/filter và không đưa chi tiết nội bộ vào lỗi.

## Prompt A: Backend API

**Objective:** Xây dựng API tra cứu tracking chỉ đọc, validation, business logic và server-side error handling trên NestJS 11/TypeORM/MySQL hiện có.

Tạo endpoint public `POST /api/v1/orders/track` trong checkout/orders module hiện có hoặc một tracking feature module tối thiểu nhất quán với kiến trúc. Endpoint không yêu cầu login nhưng phải đọc cookie browser `clicon_cart` theo integration hiện có; supplied identifiers hoặc account login không được thay thế originating-browser ownership. Không chấp nhận query parameters hay unknown body fields.

**REQUEST FORMAT:**

```json
{
  "orderNumber": "CL-00001234",
  "billingEmail": "customer@example.com"
}
```

- `orderNumber`: string bắt buộc; trim; 1–100 Unicode code point; cấm control characters; so sánh exact, giữ nguyên case.
- `billingEmail`: string bắt buộc; trim, lowercase; email hợp lệ; tối đa 254 ký tự; so với contact email snapshot của checkout.
- Không nhận account ID, cart ID, quote ID, order UUID hoặc fulfillment status.

Trong service, resolve browser token giống UC-07, tìm order trong originating browser context thông qua quan hệ order→checkout quote/owner digest hiện có, rồi match normalized billing email. Unknown order, email mismatch, thiếu browser context và order của browser khác đều trả cùng một no-match result. Không tiết lộ input nào đã match.

Đọc immutable order snapshot: display order number, `placedAt`, tổng quantity của order items thành `itemCount`, currency `USD`, saved final total quy đổi chính xác sang integer cents, fulfillment snapshot và toàn bộ events newest-first. Kiểm tra trước khi trả response:

- event đầu tiên theo sequence phải là sequence 1, stage `ORDER_PLACED`, occurredAt bằng `placedAt`;
- sequence dương, duy nhất; timestamps không giảm theo sequence;
- stage chỉ tiến theo `ORDER_PLACED → PACKAGING → ON_THE_ROAD → DELIVERED`, không skip/backtrack; nhiều event cùng stage được phép;
- event có id UUID duy nhất, message plain text không rỗng tối đa 500 code point;
- highest-sequence stage bằng current `fulfillmentStatus`;
- `deliveredAt` null trừ `DELIVERED`, khi đó bằng thời điểm DELIVERED event đầu tiên;
- `expectedDeliveryDate` là `YYYY-MM-DD` hợp lệ hoặc null; `deliveryTimeZone` là `America/Los_Angeles` cho fixture này.

Dữ liệu fulfillment thiếu/mâu thuẫn phải trả service unavailable; không tự dựng timeline. Mỗi order mới từ UC-07 phải được tạo cùng `ORDER_PLACED` snapshot và placement event trong chính transaction place-order. Order cũ được initialization một lần từ persisted `placedAt` qua migration/backfill đã duyệt, không fabrication theo lookup.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "tracking": {
    "orderNumber": "CL-00001234",
    "orderStatus": "PLACED",
    "placedAt": "2026-09-18T10:03:00.000Z",
    "itemCount": 2,
    "currency": "USD",
    "total": 340300,
    "fulfillmentStatus": "PACKAGING",
    "expectedDeliveryDate": "2026-09-22",
    "deliveryTimeZone": "America/Los_Angeles",
    "deliveredAt": null,
    "events": [
      {
        "id": "39a414e5-b445-49fb-aedc-d39d0d163268",
        "sequence": 2,
        "stage": "PACKAGING",
        "occurredAt": "2026-09-18T11:00:00.000Z",
        "message": "Your order is being prepared for shipment."
      },
      {
        "id": "c9de7d57-8c69-4f16-8071-549871331ac0",
        "sequence": 1,
        "stage": "ORDER_PLACED",
        "occurredAt": "2026-09-18T10:03:00.000Z",
        "message": "Your order has been placed."
      }
    ]
  }
}
```

**NORMALIZED HTTP SUCCESS RESPONSE:** HTTP 200 `{ "success": true, "message": "Order tracking retrieved.", "data": { "tracking": { ... } } }`.

**ERROR HANDLING:**

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`; optional `errors` chỉ map request fields sang mảng message không rỗng.
- HTTP 404 `ORDER_NOT_FOUND`: `No matching order is available. Check your order number and billing email in the browser used at checkout.` cho mọi no-match/access case.
- HTTP 503 `TRACKING_UNAVAILABLE`: `Order tracking is temporarily unavailable. Please try again later.` cho dependency failure hoặc fulfillment data không nhất quán.
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.` cho unexpected failure.

Giữ endpoint read-only: lookup/refresh không sửa cart, inventory, fulfillment, payment hoặc order status; không tạo event.

## Prompt B: Frontend UI

**Objective:** Xây dựng chính xác hai màn hình Track Order theo frozen Figma dataset, dùng React 18, TypeScript, Vite 8, Tailwind CSS 3 và shared Clicon shell hiện có.

- Use Case: `UC-008 - Track Order`
- Components/pages: `TrackOrderPage`, `TrackOrderDetailsPage` và các component tracking nhỏ có thể tái sử dụng.
- Routes: `/track-order`, `/track-order/details` với direct navigation/reload support.
- Figma frames: `09_Track Order` node `418:10475` (1920×1264) và `10_Track Order_Details` node `418:11361` (1920×1704).
- Frozen dataset: `clicon-v1-2026-09-21`; manifest `resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json`; checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Detailed UI mapping: N/A; không có inference/mismatch ngoài các project supplements đã được UC cho phép.

Tái dựng đầy đủ mọi visible node/group trong hai frame: shared blue three-row header, active orange Track Order navigation, breadcrumb, centered content, footer, typography Public Sans, lookup form hai cột, info hint, orange CTA, pale-yellow order summary, blue amount, arrival text, four-stage progress indicator, stage icons/labels và newest-first activity rows. Tái sử dụng `AppShell`, `CliconHeader`, `CliconFooter` và assets hiện có; bổ sung local assets từ frozen dataset khi thiếu. Không dùng remote/temporary Figma URLs.

Lookup screen phải đổi source text sai về email thành: `Enter the order number shown on your checkout confirmation and the email used at checkout.` Nhãn vẫn là `Order ID`, kèm guidance `Use the order number from your confirmation, for example CL-00001234.` nhưng không enforce prefix mẫu.

Result screen dùng data thật: order number, `N items`, placement time, saved total, estimate/fallback, milestone states và activity. Không copy sample history, invalid time `2:61 PM`, delivered sample hoặc Packaging inconsistency từ Figma. Earlier stages complete, current nonterminal active, later pending; `DELIVERED` làm cả bốn complete. Expose text/ARIA state ngoài màu/icon.

Thêm tối thiểu, cùng design tokens, các controls/states UC yêu cầu nhưng Figma không quan sát: `Refresh tracking`, `Track another order`, loading, inline validation, no-match/service feedback, stale-refresh label và missing/stale estimate messages. Đây là visual inference đã được UC cho phép; không phát minh navigation/API khác. Header/footer Track Order links phải vào `/track-order`; Figma-only controls khác giữ visual-only nếu chưa có UC behavior.

FE runtime visual gate phải đạt 100% visible-node structural coverage và perceptual similarity `>= 0.90` ở viewport chuẩn khi deterministic. Không tạo/chạy tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Nối hai page vào API và triển khai success flow cùng refresh/recovery đúng UC.

Tạo typed tracking API service dùng `httpClient.post('/v1/orders/track', payload, { signal })`. State phải tách:

- current form values `orderNumber`, `billingEmail`;
- submitted lookup values gắn với snapshot đang hiển thị;
- current tracking result;
- initial-submit loading, refresh status và feedback;
- request identity/AbortController để ignore obsolete responses và unmounted pages.

Submit payload `{ orderNumber, billingEmail }` chỉ sau local validation. Parse normalized envelope và đọc `response.data.data.tracking`; runtime-check toàn bộ required fields, integer USD cents, enums, timestamps, local delivery date, event uniqueness/order/chronology và fulfillment coherence trước khi render.

Success actions theo thứ tự:

1. Với lookup mới, clear previous result trước loading/error state.
2. Gọi API và chỉ chấp nhận response của request mới nhất.
3. Lưu tracking snapshot và submitted lookup values trong page-session memory state; không dùng URL, localStorage hoặc account state.
4. Navigate `/track-order/details` chỉ khi có result hợp lệ.
5. Render total từ integer cents, item count là tổng quantities, timestamps trong `America/Los_Angeles` kèm timezone label; expectedDeliveryDate xử lý như local date.

`Refresh tracking` gọi lại cùng endpoint bằng submitted lookup values, giữ snapshot cũ và hiển thị `Refreshing tracking...`; success thay snapshot, failure giữ snapshot và ghi `Could not refresh. Showing the previous result.` Không polling tự động. `Track another order` trở về `/track-order`, clear result, cho nhập mới.

Direct navigation/full reload `/track-order/details` không có in-memory state phải redirect về form với `Enter your order number and billing email to view tracking.` Browser Back khôi phục form khi state còn trong page session. URL tuyệt đối không chứa email hoặc order identifier.

Arrival rendering:

- estimate null: `Estimated arrival is not available yet.`;
- undelivered + estimate tương lai/hiện tại: trình bày là estimate, không guarantee;
- undelivered + estimate đã qua theo delivery timezone: `The estimated arrival date has passed. Check the latest tracking activity.`;
- delivered: `Delivered on <deliveredAt>`.

Không thay thế UC-07 `View Order`; tracking chỉ qua các shared Track Order links.

## Prompt D: Validation and Error Handling

**Objective:** Hoàn thiện client validation, loading, recovery và safe error handling.

Client validation phản chiếu đúng contract áp dụng được:

- order number: trim; bắt buộc; 1–100 Unicode code point; cấm control characters; không uppercase/lowercase hoặc bóc prefix;
- billing email: trim/lowercase khi submit; bắt buộc; email format hợp lệ; tối đa 254 ký tự;
- không gọi API khi invalid; focus/associate inline feedback với field; giữ values để người dùng sửa.

Initial submit: disable two inputs và `TRACK ORDER`, show loading indicator/text, prevent duplicate submit. Refresh: giữ UI snapshot, disable refresh control và show `Refreshing tracking...`. A new explicit lookup clears previous result; refresh failure không clear snapshot.

Map API errors:

- 400: show server field errors khi có và safe body message; không tự submit lại đến khi user sửa.
- 404: show exact no-match message, không tiết lộ input nào đúng/sai; offer correction và `/shop`.
- 503: show exact temporary-unavailable message và manual retry.
- 500/unknown HTTP: show `Unable to complete your request. Please try again later.` và manual retry.
- no HTTP response: `Unable to connect. Please check your connection and try again.`
- malformed success/contradictory tracking: `Unable to load tracking information. Please try again.`; không hiển thị partial/invented data.
- aborted/obsolete request: không ghi error UI và không overwrite newer state.

Không diễn giải service/network failure thành empty activity, order-not-found hoặc delivered. Không clear cart, decrement inventory, mark COD paid, đổi fulfillment/order/payment state, tạo order/event, hoặc mở rộng sang cancellation/refund.
