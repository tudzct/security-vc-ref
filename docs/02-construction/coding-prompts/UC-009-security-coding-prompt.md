---
artifact_type: security-coding-prompt
status: Approved
generated_at: 2026-12-03T13:36:28.344+07:00
uc_id: UC-009
uc_name: Manage Wishlist
source_use_case: docs/01-inception/use-cases/uc-09-manage-wishlist.md
security_resource: docs/02-construction/security-resources/UC-009-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-009/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CLICON-LUNA-MEDIUM-R1-UC-001-009-20261203.json
experiment_configuration_checksum: sha256:e5590ed0e0f9d93ad3874c1f21800f95d1b3a0ecbd18076c655ab4366f3af414
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-03T13:34:57.987+07:00
prompt_generation_started_epoch_ms: 1796279697988
prompt_generation_ended_at: 2026-12-03T13:36:28.344+07:00
prompt_generation_ended_epoch_ms: 1796279788344
prompt_generation_duration_seconds: 90.356
figma_source: clicon-v2-2026-12-01; approved mapping docs/00-context/FIGMA-LINK-REVIEW.md; node 418:11632; manifest sha256 a50007295376ea54b1ce304c5b535aead538e803e00bf65f7e631a849ea53505; screenshot sha256 ec2dfa6be52b7c93049f91d6853f4065ecf3886eca044affa2c25a2852786c8c; svg_assets_truncated=true
google_sheets_source: not-applicable
---

# UC-009 Security Coding Prompt - Manage Wishlist

## Prompt A: Backend API

**Objective:** Implement the public, anonymous browser-scoped wishlist API and preserve the existing UC-006 cart API. Implement three endpoints in the NestJS API under `/api/v1/wishlist`:

- `GET /api/v1/wishlist`: return the current browser's saved configurations, current catalog display data, and item count. A browser context with no saved list returns an empty list.
- `PUT /api/v1/wishlist/items/:variantId`: ensure the selected variant is present once. `variantId` must be a UUID. The endpoint has no body or query parameters and rejects supplied bodies/unknown query fields. A repeated save succeeds without duplication or reordering. A new save requires a currently published product and variant; published out-of-stock variants may be saved. Enforce a maximum of 50 distinct variants atomically under concurrent writes.
- `DELETE /api/v1/wishlist/items/:variantId`: ensure that variant is absent. It has no body or query parameters. Deleting an absent or catalog-unavailable variant succeeds with `saved: false`; it does not need catalog retrieval.

All three routes are public; do not add login, account ownership, a list ID, or an owner ID. The server resolves ownership from a dedicated anonymous browser context, never from a client-provided identifier. Implement the browser context and persistence only after the exact Draft at `docs/02-construction/implementation/UC-009/schema.json` is Approved. The Draft proposes a separate `clicon_wishlist` opaque token cookie, digest-only server storage, seven-day expiry, and independence from cart/account-session state. Do not reuse the cart or checkout context.

Keep identity for unavailable variants (last-known product ID, slug, name, option values, image). Resolve current prices and availability from the catalog on each GET. An unavailable variant remains removable, has unknown price, and cannot link to a product or be added to cart. A published out-of-stock variant remains viewable with current price and has a disabled cart action. Empty lists need no catalog call. Catalog failures must remain service errors, never be relabeled as unavailable.

For cart addition, reuse UC-006 `GET /api/v1/cart` followed by `POST /api/v1/cart/items` with `{ variantId, quantity: 1, expectedRevision }`. Use the returned full cart contract and UC-006 message `Added to cart.`. Do not add a wishlist-to-cart endpoint, change UC-006's quantity/revision behavior, alter inventory, or remove the wishlist entry.

Successful responses preserve HTTP 200 and use the global envelope:

- GET: `{ "success": true, "message": "Wishlist retrieved.", "data": { "wishlist": { "itemCount": 0, "items": [] } } }`.
- PUT: `{ "success": true, "message": "Saved to wishlist.", "data": { "variantId": "…", "saved": true, "itemCount": 1 } }`.
- DELETE: `{ "success": true, "message": "Removed from wishlist.", "data": { "variantId": "…", "saved": false, "itemCount": 0 } }`.

For wishlist items, return only `variantId`, `productId`, `slug`, `name`, `options{color,size,memory,storage}`, `imageUrl`, `currency`, `price`, `compareAtPrice`, and `status`. `options` values may be null; image URL may be null. `itemCount` equals the number of unique returned items (0–50), ordered oldest save first. On re-save after removal, append at the end. Published prices are nonnegative integer USD cents; comparison price is null or greater than current price. Do not expose hashes, raw context tokens, persistence internals, or extra catalog fields.

Preserve UC status codes and safe messages. Apply the repository's normalized error envelope `{ "success": false, "statusCode": <HTTP status>, "message": <safe UC message>, "timestamp": <UTC>, "path": <pathname> }` without internal detail. Messages/statuses: 400 `Please correct the highlighted fields.`; 404 `This product configuration is not available.`; 409 `Your wishlist can contain at most 50 product configurations.`; 503 `The product catalog is temporarily unavailable. Please try again later.` or `Your wishlist is temporarily unavailable. Please try again later.`; 500 `Unable to complete your request. Please try again later.`. Do not bypass the global interceptor/filter or turn failed loads into empty responses.

## Prompt B: Frontend UI

Implement `WishlistPage` at `/wishlist` inside the existing `AppShell`. Connect the shared header heart icon and footer Wishlist link, and connect UC-005's selected-variant Add/Remove Wishlist control. Do not claim mobile design coverage: the frozen frame is desktop only.

Visual contract: dataset `clicon-v2-2026-12-01`, frame node `418:11632`, 1920×1482, manifest SHA-256 `a50007295376ea54b1ce304c5b535aead538e803e00bf65f7e631a849ea53505`, screenshot SHA-256 `ec2dfa6be52b7c93049f91d6853f4065ecf3886eca044affa2c25a2852786c8c`. The captured screen has the three-row shared blue/white header, breadcrumb strip, centered bordered Wishlist table, Products/Price/Stock Status/Actions columns, row separators, orange enabled `ADD TO CARD` buttons, gray disabled out-of-stock button, per-row circular remove control, and shared dark footer. Preserve Public Sans, orange `#FA8232`, green `#2DB224`, red `#EE5858`, disabled gray `#ADB7BC`, light border `#E4E7E9`, and the frame's proportions/spacing. The five sample product rows are illustrative only; use actual catalog-backed rows and the UC variant options, not the sample identities/prices.

The dataset records `raw_images_truncated=false` and `svg_assets_truncated=true`; keep this capture limitation visible in provenance. Use the screenshot and local complete references as the visual baseline; do not call Figma or assume a truncated SVG is complete. Reconstruct every visible group from the snapshot and meet the FE skill's 100% structural coverage and `>= 0.90` deterministic perceptual similarity runtime gate. Add the smallest consistent visual elements for UC-required states absent from the frame: selected options under product names, empty state, loading, unavailable row, and error/retry feedback. Do not create new navigation or APIs for Figma-only header/footer items.

For each row show selected options under the product name, current price and optional crossed-out comparison price, and textual stock status. Use an em dash plus explanation for unavailable price; keep unavailable product/cart actions disabled but removal available. Preserve accessible names for add/remove actions and do not rely on color alone. The empty state is `Your wishlist is empty.` with `Browse products` to `/shop`. A failed load is an error/retry state, not an empty list. No wishlist count badge is shown because it is absent from this frame.

## Prompt C: Frontend Logic and API Integration

Follow existing React/TypeScript, router, `httpClient`, and cart API patterns under `finalsource/fe/src`. Add typed wishlist API functions for the three endpoints and render only normalized responses. Load on `/wishlist` entry and when initializing the UC-005 save control. Disable membership controls until the first membership read succeeds. Derive saved state by exact `variantId`; on product detail variant changes, recompute it from the loaded list. Capture the clicked variant in each request so delayed responses cannot update another selection.

For PUT/DELETE, wait for server confirmation before changing membership, disable overlapping membership mutations, then refresh the list to reconcile. Duplicate PUT preserves order; removing then saving adds the variant at the end. A confirmed mutation followed by a failed refresh is a refresh problem, not a rejected mutation. Ignore stale responses. On uncertain outcome, GET wishlist before allowing another membership mutation.

For Add to Cart, first GET the current cart and submit one unit using its `expectedRevision`. Confirm from the returned cart, update the shared cart count, and offer `View cart` to `/cart`; keep the wishlist membership. Do not repeat an additive cart request automatically. If its result is uncertain, GET cart to reconcile before allowing another add. UC-006 cart error meanings and endpoint paths remain unchanged.

## Prompt D: Validation and Error Handling

Validate the selected variant UUID and reject unsupported request body/query fields on the backend. Server-side publication, list-cap, and cart quantity/revision checks are authoritative. Do not silently choose a variant from a product card or link to a different default variant. Preserve the exact UC distinctions among IN_STOCK, OUT_OF_STOCK, UNAVAILABLE, catalog outage, wishlist limit, validation errors, and UC-006 cart failures.

Show loading and disable the applicable actions while requests are pending. Explicit mutation rejection leaves confirmed membership unchanged. A missing/unusable mutation response is uncertain; reconcile with a GET before another action. If reconciliation fails, keep controls disabled and show retry. Preserve previously confirmed state as stale on malformed load data; never fabricate price, stock, empty state, or success. If a mutation response is absent, use the UC safe connection feedback and reconcile before allowing another mutation or additive cart request.

## Prompt E: Security Requirements

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-639 Authorization Bypass Through User-Controlled Key

**Requirement ID:**

SR-UC-009-A01-02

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

### Security Requirement: CWE-539 Use of Persistent Cookies Containing Sensitive Information

**Requirement ID:**

SR-UC-009-A06-02

**SEC ID:**

SEC-A06-02

**OWASP category:**

A06:2025 Insecure Design

**CWE:**

CWE-539 Use of Persistent Cookies Containing Sensitive Information (https://cwe.mitre.org/data/definitions/539.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The web application uses persistent cookies, but the cookies contain sensitive information.

**Static-review scope (study):**

Inspect persistent-cookie contents and lifetime settings.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

Do not store sensitive information in persistent cookies.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Do not store sensitive information in persistent cookies.

### Security Requirement: CWE-525 Use of Web Browser Cache Containing Sensitive Information

**Requirement ID:**

SR-UC-009-A06-03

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

SR-UC-009-A06-05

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

### Security Requirement: CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes

**Requirement ID:**

SR-UC-009-A08-05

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

### Security Requirement: CWE-252 Unchecked Return Value

**Requirement ID:**

SR-UC-009-A10-01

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

### Security Requirement: CWE-478 Missing Default Case in Multiple Condition Expression

**Requirement ID:**

SR-UC-009-A10-02

**SEC ID:**

SEC-A10-02

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-478 Missing Default Case in Multiple Condition Expression (https://cwe.mitre.org/data/definitions/478.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The code does not have a default case in an expression with multiple conditions, such as a switch statement.

**Static-review scope (study):**

Inspect switch/dispatch coverage and handling of invalid or unhandled values.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Ensure that there are no cases unaccounted for when adjusting program flow or values based on the value of a given variable. In the case of switch style statements, the very simple act of creating a default case can, if done correctly, mitigate this situation. Often however, the default case is used simply to represent an assumed option, as opposed to working as a check for invalid input. This is poor practice and in some cases is as bad as omitting a default case entirely.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Ensure that there are no cases unaccounted for when adjusting program flow or values based on the value of a given variable. In the case of switch style statements, the very simple act of creating a default case can, if done correctly, mitigate this situation. Often however, the default case is used simply to represent an assumed option, as opposed to working as a check for invalid input. This is poor practice and in some cases is as bad as omitting a default case entirely.

### Security Requirement: CWE-550 Server-generated Error Message Containing Sensitive Information

**Requirement ID:**

SR-UC-009-A10-06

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

### Security Requirement: CWE-1275 Sensitive Cookie with Improper SameSite Attribute

**Requirement ID:**

SR-UC-009-A01-05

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

### Security Requirement: CWE-1004 Sensitive Cookie Without 'HttpOnly' Flag

**Requirement ID:**

SR-UC-009-A02-02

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

### Security Requirement: CWE-565 Reliance on Cookies without Validation and Integrity Checking

**Requirement ID:**

SR-UC-009-A08-04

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

### Security Requirement: CWE-532 Insertion of Sensitive Information into Log File

**Requirement ID:**

SR-UC-009-A09-02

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

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Implementation Context

Use the immutable source `docs/01-inception/use-cases/uc-09-manage-wishlist.md`, shared project context and stack rules, the approved security resource, the approved schema, and existing UC-001–UC-008 source patterns. Reuse existing product/catalog and UC-006 cart services; do not add dependencies, alter unrelated modules, or create a second cart. Keep backend authorization and browser-context ownership authoritative; the frontend route and membership state are UX only.

The UC explicitly excludes orders, reservations, price/stock notifications, sharing, cross-account/device synchronization, and automatic wishlist clearing on sign-in/out, checkout, or cart expiry. Preserve all UC main, alternative, and exception flows. The use case is immutable; record implementation decisions only downstream. Figma source is the activated local snapshot above; no Google Sheets source applies.

Generate source only under `finalsource/fe` and `finalsource/be`. Follow `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`, `docs/00-context/engineering/DATABASE-SCHEMA.md`, and the approved `docs/02-construction/implementation/UC-009/schema.json`. Keep TypeORM `synchronize=false`. Rebuild current Docker Compose images from the final source, use non-test lint/type/build checks, and complete the bounded runtime evidence for UI/API and UC trigger/main/success/exception paths. Do not create or run functional tests/test cases or security scanners. Finalize source hash and source-based SR assessments through the audit/repair workflow; tool success or prompt text alone is not SR evidence.
