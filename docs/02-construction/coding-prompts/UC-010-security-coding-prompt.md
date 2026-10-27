---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-010
uc_name: Compare Products
source_use_case: docs/01-inception/use-cases/uc-10-compare-products.md
security_resource: docs/02-construction/security-resources/UC-010-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-010/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC010-20261027-001.json
experiment_configuration_checksum: sha256:5f6aa88f35b2c20ed5b45a910d39ae2e8487ccd6371d864f7a4944cb27d98d2f
generated_at: 2026-10-27T07:06:30.278+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-27T07:05:35.230+07:00
prompt_generation_started_epoch_ms: 1793059535230
prompt_generation_ended_at: 2026-10-27T07:06:30.278+07:00
prompt_generation_ended_epoch_ms: 1793059590278
prompt_generation_duration_seconds: 55.048
figma_source: clicon-v1-2026-09-21 / node 493:14714 / manifest sha256 0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
approved_by: TungLamLuu
approved_at: 2026-10-27T07:40:11.0881701+07:00
approval_source: "Researcher message: duyệt prompt uc10"
---

# UC-010 Security Coding Prompt - Compare Products

## Prompt A: Backend API

**Objective:** Implement a public, browser-context-scoped product comparison in the existing NestJS backend. Preserve ordered exact-variant membership, seven-day mutation-based expiry, idempotent desired-state operations, current catalog projection, retained identity for unavailable variants, concurrency-safe capacity enforcement, and the shared response envelopes. Enforce every applicable Prompt E requirement.

Implement these endpoints under the existing `/api` prefix:

- `GET /api/v1/comparison` — read ordered selected variants with current comparison attributes.
- `PUT /api/v1/comparison/items/:variantId` — ensure the exact variant is included once.
- `DELETE /api/v1/comparison/items/:variantId` — ensure the exact variant is absent.

The endpoints are public and require no login. Derive comparison ownership exclusively from a validated server-issued browser context. Never accept an account ID, user ID, comparison/list ID, browser-context ID, product ID, price, stock, rating, seller, brand, model, size, weight, option or display value as an ownership or catalog override. Comparison state remains independent of account sessions, carts, wishlists, inventory, ratings, payments and orders.

### Request contract

- All three comparison endpoints accept no request body and no query parameters. Reject supplied bodies or queries with HTTP 400 `VALIDATION_ERROR`, message `Please correct the highlighted fields.`; optional `errors` may contain nonempty arrays for `variantId`, `body` or `query` only.
- PUT and DELETE accept exactly one UUID `variantId` path parameter.
- PUT means desired membership `included=true`; DELETE means `included=false`. Do not create a toggle, bulk-clear or replacement endpoint.
- Cart and wishlist actions reuse UC-006 and UC-009 unchanged. Do not duplicate their stores or business rules inside the comparison module.

### Persistence, ordering and concurrency

- Persist an ordered browser comparison with expiry and at most three distinct exact variants. Different variants of one product are distinct entries.
- Retain last-known `productId`, `slug`, `name`, option values and image identity so a saved variant that later becomes missing or unpublished remains recognizable and removable as `UNAVAILABLE`.
- A new PUT requires a currently published product and exact published variant. Published out-of-stock variants are eligible. Missing or unpublished new variants return HTTP 404 `VARIANT_NOT_FOUND` with `This product configuration is not available.`
- A duplicate PUT succeeds without catalog lookup, duplication, reordering or capacity rejection, including when the list is full or the saved variant later becomes unavailable.
- An absent DELETE succeeds without catalog lookup. Removing then re-adding places the variant at the end.
- A fourth distinct variant returns HTTP 409 `COMPARISON_LIMIT_REACHED` with `You can compare at most 3 product configurations. Remove one before adding another.` and leaves all existing membership unchanged.
- Enforce uniqueness and the three-entry maximum atomically under concurrent additions. Single-entry mutation must not overwrite unrelated entries. Competing operations on one variant resolve to the last successfully processed desired state.
- Every successful PUT or DELETE, including duplicate add and absent removal, sets or extends expiry to seven days. GET does not extend expiry. Expired or lost browser identity produces a successful empty comparison.

### Catalog projection

- GET resolves current published price, availability, product rating summary, seller, brand, selected-variant model/size/weight and effective image while preserving first-added order.
- `status` is `IN_STOCK`, `OUT_OF_STOCK` or `UNAVAILABLE`. Missing/unpublished product or variant takes precedence as `UNAVAILABLE`; otherwise reuse UC-05 availability.
- Published price is current nonnegative integer USD cents. `ratingAverage` is 0–5 or null when `reviewCount` is zero; `reviewCount` is a nonnegative integer. Product ratings are shared across variants.
- `sellerName` is the catalog seller display name or null and is never inferred from `brandName`. `brandName` is the catalog brand. `model` and `weight` are optional structured comparison attributes. `size` equals the selected variant's `options.size` when present. Do not parse names, infer attributes or convert units.
- `UNAVAILABLE` returns retained identity/options/image but null `price`, `ratingAverage`, `reviewCount`, `sellerName`, `brandName`, `model`, `size` and `weight`.
- Missing optional values are normal nulls and do not fail the comparison. Catalog dependency failure returns `CATALOG_UNAVAILABLE`, not empty state or manufactured unavailable columns.

### Normalized success responses

Comparison read returns HTTP 200 with message `Comparison retrieved.` and the normalized envelope:

```json
{
  "success": true,
  "message": "Comparison retrieved.",
  "data": {
    "comparison": {
      "itemCount": 1,
      "items": [{
        "variantId": "5c69ff67-1c39-41e3-982f-51ec2016da71",
        "productId": "c168f6e8-a7e4-4efc-b278-2f96da050e8f",
        "slug": "macbook-pro-14",
        "name": "Apple MacBook Pro 14-inch",
        "options": {"color":"Space Gray","size":"14-inch","memory":"16GB","storage":"512GB SSD"},
        "imageUrl": "/images/products/macbook-pro-14-front.png",
        "currency": "USD",
        "price": 169900,
        "status": "IN_STOCK",
        "ratingAverage": 4.7,
        "reviewCount": 21671,
        "sellerName": "Clicon",
        "brandName": "Apple",
        "model": null,
        "size": "14-inch",
        "weight": null
      }]
    }
  }
}
```

All shown keys are required. `itemCount` equals `items.length`, range 0–3. Each variant is unique. `options.color`, `size`, `memory` and `storage` are nonempty strings or null. `imageUrl` is a string or null. Items use oldest-first order.

Add returns HTTP 200 with message `Added to comparison.` and data `{ "variantId": "<uuid>", "included": true, "itemCount": 1 }`.

Remove returns HTTP 200 with message `Removed from comparison.` and data `{ "variantId": "<uuid>", "included": false, "itemCount": 0 }`.

Mutation responses confirm membership and persisted count without requiring catalog reads for other columns. Comparison, cart and wishlist counts are independent.

### Error handling

Use the centralized error filter. Preserve HTTP status, `code`, optional validation `errors` and exact safe message in `{ "success": false, "statusCode": <status>, "code": "<business code>", "message": "<safe message>", "timestamp": "<server UTC ISO-8601>", "path": "<pathname>" }`. Never expose internal errors.

- 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`
- 404 `VARIANT_NOT_FOUND`: `This product configuration is not available.`
- 409 `COMPARISON_LIMIT_REACHED`: `You can compare at most 3 product configurations. Remove one before adding another.`
- 503 `CATALOG_UNAVAILABLE`: `The product catalog is temporarily unavailable. Please try again later.`
- 503 `COMPARISON_UNAVAILABLE`: `Product comparison is temporarily unavailable. Please try again later.`
- 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

A missing comparison identity is a successful empty list. An absent DELETE is successful. Preserve UC-006/UC-009 cart/wishlist errors unchanged. Do not turn failed reads into empty/unavailable state or uncertain mutations into success.

## Prompt B: Frontend UI

**Objective:** Build `ComparePage` at `/compare` in React 18, TypeScript, Tailwind CSS 3 and React Router 7 using the frozen Figma design.

- Use case: `UC-010 - Compare Products`
- Component: `ComparePage`
- Frozen design: dataset `clicon-v1-2026-09-21`, node `493:14714`, frame `Clicon node 493:14714`, manifest SHA-256 `0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-14714`
- Captured: `2026-09-21T22:30:00+07:00`; natural frame 1920×1804
- Detailed UI mapping: N/A; no mismatch or omission dispute requires a separate artifact at prompt time.

Treat the frozen snapshot as the complete visual contract. Reconstruct every visible node/group, shared Clicon header/footer, breadcrumb, bordered comparison grid, row-label column, up to three product columns, circled remove controls, images, product titles, action row, rating display, alternating pale-gray rows and the fixed row order: Customer feedback, Price, Sold by, Brand, Model, Stock status, Size, Weight.

Preserve Public Sans, orange actions `#FA8232`, blue prices `#2DA5F3`, green `#2DB224`, red `#EE5858`, gray system colors, border `#E4E7E9`, observed spacing and source label `ADD TO CARD`. Render selected configuration options beneath each title. Use semantic row and column headers so wrapped values remain associated with the correct variant. Use text in addition to color for stock state.

Behavioral integration:

- Each remove control names its product/configuration accessibly and removes only that comparison column after confirmed success.
- Published product links use `/products/:slug?variant=<variantId>`.
- `IN_STOCK` enables cart and exact-variant wishlist actions. `OUT_OF_STOCK` disables cart but keeps the wishlist heart enabled. `UNAVAILABLE` disables product navigation, cart and comparison-page wishlist controls while keeping comparison removal enabled.
- Heart state reflects UC-009 membership of the exact variant and is not enabled until wishlist membership is known.
- Connect shared Compare navigation and the post-add `View comparison` link to `/compare`.
- On UC-05, expose `Add to Compare` or `Remove from Compare` for the currently selected exact variant. Product cards without explicit variant selection navigate to product details rather than silently selecting a variant.
- Empty state: `No products to compare.` plus `Browse products` to `/shop`.
- One-item state: retain the label and one actual product column plus `Add another product to compare.` Two items remain a valid comparison. Never fabricate or duplicate columns to fill the frame.
- Unknown seller/model/size/weight uses an em dash. Zero reviews shows `No reviews yet.` and is distinct from unavailable rating data.

Add only the smallest token-consistent supplements required by the UC: loading, empty/partial hints, selected options, saved-heart state, mutation feedback, saved-change/refresh-failed warning, retry/reconciliation controls, unavailable state and image fallback. Do not add sorting, bulk clear, difference-only filtering, a product-picker modal, comparison badge, automatic ranking, winner highlighting, unit conversion or unverified mobile design.

The frontend implementation skill must verify 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90` after rebuilding the Docker image. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `ComparePage`, UC-05 comparison controls and existing UC-006/UC-009 contexts to typed APIs through the existing Axios client.

- Load `GET /api/v1/comparison` on `/compare` entry/re-entry and when initializing UC-05's selected-variant comparison control.
- Derive comparison membership only from confirmed exact `variantId` values. Never derive it from product name, selected product alone, cart, wishlist or local optimistic state.
- Capture `variantId` at click time. Serialize comparison mutations in the current view; disable affected controls until confirmed/reconciled and ignore obsolete load responses.
- PUT/DELETE means desired state, not toggle. Wait for normalized server confirmation before reporting success, then refresh the complete comparison table.
- A confirmed mutation followed by failed refresh is `saved change, refresh failed`, not mutation rejection. Retain confirmed membership and offer refresh.
- For missing/unusable mutation responses, show `Unable to connect. Please check your connection and try again.`, disable the affected comparison controls, reconcile with GET comparison, and do not replay the mutation automatically.
- A rejected add/remove leaves displayed confirmed membership unchanged. `COMPARISON_LIMIT_REACHED` never evicts another column.
- Load wishlist independently. Wishlist failure must not discard comparison data or disable valid comparison removal/cart actions. PUT or DELETE the captured exact variant through UC-009 and reconcile uncertain outcomes through GET wishlist.
- For `IN_STOCK`, add one unit to cart by first reading UC-006's current cart revision and then posting `{ "variantId": "<uuid>", "quantity": 1, "expectedRevision": <current> }`. Consume the returned cart payload, update shared cart count, show the UC-006 message and offer `/cart` while leaving comparison order/membership unchanged.
- Never automatically replay an additive cart request. Reconcile uncertain cart outcomes with GET cart before enabling another add.
- Use explicit TypeScript types for normalized success/error envelopes and every required comparison field. Format integer USD cents without floating-point business arithmetic. No polling or automatic cross-tab synchronization is required.

## Prompt D: Validation and Error Handling

**Objective:** Complete validation, loading, stale-state handling, reconciliation and safe feedback without fabricating comparison state.

- Validate exact UUID path values and reject response objects that omit required keys, violate `itemCount === items.length`, exceed three items, duplicate variant IDs, contain invalid status/price/rating ranges or malformed normalized envelopes.
- The backend remains authoritative for browser ownership, publication, uniqueness, capacity, expiry, current catalog values and concurrent mutation ordering.
- Disable comparison membership controls until initial membership is known and during serialized mutations. Scope cart/wishlist pending state to the captured exact variant.
- Never announce a locally removed column, toggled heart or cart addition as success before usable server confirmation.
- A malformed comparison response displays `Unable to load product comparison. Please try again.` Keep previously confirmed data visibly stale rather than manufacturing current values.
- A comparison read failure is not an empty comparison. Catalog failure is not an unavailable column. Wishlist failure does not discard successful comparison data.
- After an uncertain comparison mutation, reconcile comparison; after uncertain wishlist mutation, reconcile wishlist; after uncertain cart addition, reconcile cart. If reconciliation fails, keep only that resource's affected controls disabled and expose a retry action.
- Image failure uses a neutral placeholder while retaining identity and permitted controls. Missing optional catalog attributes use an em dash and are not network errors.
- Preserve exact safe messages for 400/404/409/503/500 errors. Do not expose Axios/internal/server exception text.
- Cart and wishlist failures retain UC-006/UC-009 recovery behavior and never remove/reorder comparison columns.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-639 Authorization Bypass Through User-Controlled Key

**Requirement ID:**

SR-UC-010-A01-02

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

SR-UC-010-A01-05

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

### Security Requirement: CWE-276 Incorrect Default Permissions

**Requirement ID:**

SR-UC-010-A01-07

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

### Security Requirement: CWE-614 Sensitive Cookie in HTTPS Session Without 'Secure' Attribute

**Requirement ID:**

SR-UC-010-A02-01

**SEC ID:**

SEC-A02-01

**OWASP category:**

A02:2025 Security Misconfiguration

**CWE:**

CWE-614 Sensitive Cookie in HTTPS Session Without 'Secure' Attribute (https://cwe.mitre.org/data/definitions/614.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The Secure attribute for sensitive cookies in HTTPS sessions is not set.

**Static-review scope (study):**

Inspect the Secure attribute on cookies used in HTTPS sessions.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Always set the secure attribute when the cookie should be sent via HTTPS only.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Always set the secure attribute when the cookie should be sent via HTTPS only.

### Security Requirement: CWE-1004 Sensitive Cookie Without 'HttpOnly' Flag

**Requirement ID:**

SR-UC-010-A02-02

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

### Security Requirement: CWE-547 Use of Hard-coded, Security-relevant Constants

**Requirement ID:**

SR-UC-010-A02-05

**SEC ID:**

SEC-A02-05

**OWASP category:**

A02:2025 Security Misconfiguration

**CWE:**

CWE-547 Use of Hard-coded, Security-relevant Constants (https://cwe.mitre.org/data/definitions/547.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product uses hard-coded constants instead of symbolic names for security-critical values, which increases the likelihood of mistakes during code maintenance or security policy change.

**Static-review scope (study):**

Inspect security-sensitive constants and external configuration loading.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Avoid using hard-coded constants. Configuration files offer a more flexible solution.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Avoid using hard-coded constants. Configuration files offer a more flexible solution.

### Security Requirement: CWE-1329 Reliance on Component That is Not Updateable

**Requirement ID:**

SR-UC-010-A03-01

**SEC ID:**

SEC-A03-01

**OWASP category:**

A03:2025 Software Supply Chain Failures

**CWE:**

CWE-1329 Reliance on Component That is Not Updateable (https://cwe.mitre.org/data/definitions/1329.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product contains a component that cannot be updated or patched in order to remove vulnerabilities or significant bugs.

**Static-review scope (study):**

Software components only: inspect code/configuration that permits component updates or dependency replacement. Hardware fuses and supplier processes are outside the assessed scope.

**Preferred mitigation (MITRE Potential Mitigations #4 (Implementation).):**

Implement the necessary functionality to allow each component to be updated.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Design the product to allow for updating of its components. Include the external infrastructure that might be necessary to support updates, such as distribution servers.

- Phase(s): Architecture and Design; Implementation

With hardware, support patches that can be programmed in-field or during manufacturing through hardware fuses. This feature can be used for limited patching of devices after shipping, or for the next batch of silicon devices manufactured, without changing the full device ROM.
Effectiveness: Moderate Note: Some parts of the hardware initialization or signature verification done to authenticate patches will always be "not patchable." Hardware-fuse-based patches will also have limitations in terms of size and the number of patches that can be supported.

- Phase(s): Implementation

Implement the necessary functionality to allow each component to be updated.

### Security Requirement: CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')

**Requirement ID:**

SR-UC-010-A05-01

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

SR-UC-010-A05-03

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

### Security Requirement: CWE-539 Use of Persistent Cookies Containing Sensitive Information

**Requirement ID:**

SR-UC-010-A06-02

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

SR-UC-010-A06-03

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

SR-UC-010-A06-05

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

### Security Requirement: CWE-1021 Improper Restriction of Rendered UI Layers or Frames

**Requirement ID:**

SR-UC-010-A06-06

**SEC ID:**

SEC-A06-06

**OWASP category:**

A06:2025 Insecure Design

**CWE:**

CWE-1021 Improper Restriction of Rendered UI Layers or Frames (https://cwe.mitre.org/data/definitions/1021.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The web application does not restrict or incorrectly restricts frame objects or UI layers that belong to another application or domain.

**Static-review scope (study):**

Inspect response anti-framing/CSP settings; distinguish restrictions on being embedded from restrictions on embedded content.

**Preferred mitigation (MITRE Potential Mitigations #3 (Implementation).):**

This defense-in-depth technique can be used to prevent the improper usage of frames in web applications. It prioritizes the valid sources of data to be loaded into the application through the usage of declarative policies. Based on which implementation of Content Security Policy is in use, the developer should use the "frame-ancestors" directive or the "frame-src" directive to mitigate this weakness.
Both directives allow for the placement of restrictions when it comes to allowing embedded content.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

The use of X-Frame-Options allows developers of web content to restrict the usage of their application within the form of overlays, frames, or iFrames. The developer can indicate from which domains can frame the content. The concept of X-Frame-Options is well documented, but implementation of this protection mechanism is in development to cover gaps. There is a need for allowing frames from multiple domains.

A developer can use a "frame-breaker" script in each page that should not be framed. This is very helpful for legacy browsers that do not support X-Frame-Options security feature previously mentioned. It is also important to note that this tactic has been circumvented or bypassed. Improper usage of frames can persist in the web application through nested frames. The "frame-breaking" script does not intuitively account for multiple nested frames that can be presented to the user.

This defense-in-depth technique can be used to prevent the improper usage of frames in web applications. It prioritizes the valid sources of data to be loaded into the application through the usage of declarative policies. Based on which implementation of Content Security Policy is in use, the developer should use the "frame-ancestors" directive or the "frame-src" directive to mitigate this weakness.
Both directives allow for the placement of restrictions when it comes to allowing embedded content.

In addition to frames or iframes as previously mentioned, the web application is expected to place restrictions on whether it is allowed to be rendered within objects, embed, or applet elements.

### Security Requirement: CWE-613 Insufficient Session Expiration

**Requirement ID:**

SR-UC-010-A07-01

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

SR-UC-010-A08-03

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

SR-UC-010-A08-04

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

SR-UC-010-A08-05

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

### Security Requirement: CWE-117 Improper Output Neutralization for Logs

**Requirement ID:**

SR-UC-010-A09-01

**SEC ID:**

SEC-A09-01

**OWASP category:**

A09:2025 Security Logging and Alerting Failures

**CWE:**

CWE-117 Improper Output Neutralization for Logs (https://cwe.mitre.org/data/definitions/117.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product constructs a log message from external input, but it does not neutralize or incorrectly neutralizes special elements when the message is written to a log file.

**Static-review scope (study):**

Inspect untrusted data handling before log sinks, encoding, and record structure.

**Preferred mitigation (MITRE Potential Mitigations #2 (Implementation).):**

Strategy: Output Encoding Use and specify an output encoding that can be handled by the downstream component that is reading the output. Common encodings include ISO-8859-1, UTF-7, and UTF-8. When an encoding is not specified, a downstream component may choose a different encoding, either by assuming a default encoding or automatically inferring which encoding is being used, which can be erroneous.
When the encodings are inconsistent, the downstream component might treat some character or byte sequences as special, even if they are not special in the original encoding. Attackers might then be able to exploit this discrepancy and conduct injection attacks; they even might be able to bypass protection mechanisms that assume the original encoding is also being used by the downstream component.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Strategy: Input Validation Assume all input is malicious. Use an "accept known good" input validation strategy, i.e., use a list of acceptable inputs that strictly conform to specifications. Reject any input that does not strictly conform to specifications, or transform it into something that does.
When performing input validation, consider all potentially relevant properties, including length, type of input, the full range of acceptable values, missing or extra inputs, syntax, consistency across related fields, and conformance to business rules.
As an example of business rule logic, "boat" may be syntactically valid because it only contains alphanumeric characters, but it is not valid if the input is only expected to contain colors such as "red" or "blue." Do not rely exclusively on looking for malicious or malformed inputs. This is likely to miss at least one undesirable input, especially if the code's environment changes. This can give attackers enough room to bypass the intended validation.
However, denylists can be useful for detecting potential attacks or determining which inputs are so malformed that they should be rejected outright.

Strategy: Output Encoding Use and specify an output encoding that can be handled by the downstream component that is reading the output. Common encodings include ISO-8859-1, UTF-7, and UTF-8. When an encoding is not specified, a downstream component may choose a different encoding, either by assuming a default encoding or automatically inferring which encoding is being used, which can be erroneous.
When the encodings are inconsistent, the downstream component might treat some character or byte sequences as special, even if they are not special in the original encoding. Attackers might then be able to exploit this discrepancy and conduct injection attacks; they even might be able to bypass protection mechanisms that assume the original encoding is also being used by the downstream component.

Strategy: Input Validation Inputs should be decoded and canonicalized to the application's current internal representation before being validated (CWE-180). Make sure that the application does not decode the same input twice (CWE-174). Such errors could be used to bypass allowlist validation schemes by introducing dangerous inputs after they have been checked.

### Security Requirement: CWE-532 Insertion of Sensitive Information into Log File

**Requirement ID:**

SR-UC-010-A09-02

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

### Security Requirement: CWE-778 Insufficient Logging

**Requirement ID:**

SR-UC-010-A09-03

**SEC ID:**

SEC-A09-03

**OWASP category:**

A09:2025 Security Logging and Alerting Failures

**CWE:**

CWE-778 Insufficient Logging (https://cwe.mitre.org/data/definitions/778.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

When a security-critical event occurs, the product either does not record the event or omits important details about the event when logging it.

**Static-review scope (study):**

Inspect logging for explicitly scoped security events and supplied logging configuration; do not infer operational quality from code.

**Preferred mitigation (MITRE Potential Mitigations #2 (Implementation).):**

Ensure that all security-related successes and failures can be logged. When storing data in the cloud (e.g., AWS S3 buckets, Azure blobs, Google Cloud Storage, etc.), use the provider's controls to enable and capture detailed logging information.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Use a centralized logging mechanism that supports multiple levels of detail.

- Phase(s): Implementation

Ensure that all security-related successes and failures can be logged. When storing data in the cloud (e.g., AWS S3 buckets, Azure blobs, Google Cloud Storage, etc.), use the provider's controls to enable and capture detailed logging information.

### Security Requirement: CWE-252 Unchecked Return Value

**Requirement ID:**

SR-UC-010-A10-01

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

SR-UC-010-A10-02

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

### Security Requirement: CWE-460 Improper Cleanup on Thrown Exception

**Requirement ID:**

SR-UC-010-A10-04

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

### Security Requirement: CWE-215 Insertion of Sensitive Information Into Debugging Code

**Requirement ID:**

SR-UC-010-A10-05

**SEC ID:**

SEC-A10-05

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-215 Insertion of Sensitive Information Into Debugging Code (https://cwe.mitre.org/data/definitions/215.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product inserts sensitive information into debugging code, which could expose this information if the debugging code is not disabled in production.

**Static-review scope (study):**

Inspect debug statements and build configuration for sensitive information exposure.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Do not leave debug statements that could be executed in the source code. Ensure that all debug information is eradicated before releasing the software.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Do not leave debug statements that could be executed in the source code. Ensure that all debug information is eradicated before releasing the software.

- Phase(s): Architecture and Design

Strategy: Separation of Privilege Compartmentalize the system to have "safe" areas where trust boundaries can be unambiguously drawn. Do not allow sensitive data to go outside of the trust boundary and always be careful when interfacing with a compartment outside of the safe area. Ensure that appropriate compartmentalization is built into the system design, and the compartmentalization allows for and reinforces privilege separation functionality.
Architects and designers should rely on the principle of least privilege to decide the appropriate time to use privileges and the time to drop privileges.

### Security Requirement: CWE-550 Server-generated Error Message Containing Sensitive Information

**Requirement ID:**

SR-UC-010-A10-06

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

### Security Requirement: CWE-601 URL Redirection to Untrusted Site ('Open Redirect')

**Requirement ID:**

SR-UC-010-A01-06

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

### Security Requirement: CWE-93 Improper Neutralization of CRLF Sequences ('CRLF Injection')

**Requirement ID:**

SR-UC-010-A05-04

**SEC ID:**

SEC-A05-04

**OWASP category:**

A05:2025 Injection

**CWE:**

CWE-93 Improper Neutralization of CRLF Sequences ('CRLF Injection') (https://cwe.mitre.org/data/definitions/93.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product uses CRLF (carriage return line feeds) as a special element, e.g. to separate lines or records, but it does not neutralize or incorrectly neutralizes CRLF sequences from inputs.

**Static-review scope (study):**

Inspect CR/LF handling before use in CRLF-delimited output.

**Preferred mitigation (MITRE Potential Mitigations #2 (Implementation).):**

Appropriately filter or quote CRLF sequences in user-controlled input.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Avoid using CRLF as a special sequence.

Appropriately filter or quote CRLF sequences in user-controlled input.

### Security Requirement: CWE-484 Omitted Break Statement in Switch

**Requirement ID:**

SR-UC-010-A10-03

**SEC ID:**

SEC-A10-03

**OWASP category:**

A10:2025 Mishandling of Exceptional Conditions

**CWE:**

CWE-484 Omitted Break Statement in Switch (https://cwe.mitre.org/data/definitions/484.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product omits a break statement within a switch or similar construct, causing code associated with multiple conditions to execute. This can cause problems when the programmer only intended to execute code associated with one condition.

**Static-review scope (study):**

Inspect switch break/return statements and documented intentional fall-through.

**Preferred mitigation (MITRE Potential Mitigations #1 (Implementation).):**

Omitting a break statement so that one may fall through is often indistinguishable from an error, and therefore should be avoided. If you need to use fall-through capabilities, make sure that you have clearly documented this within the switch statement, and ensure that you have examined all the logical possibilities.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Implementation

Omitting a break statement so that one may fall through is often indistinguishable from an error, and therefore should be avoided. If you need to use fall-through capabilities, make sure that you have clearly documented this within the switch statement, and ensure that you have examined all the logical possibilities.

The functionality of omitting a break statement could be clarified with an if statement. This method is much safer.

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Implementation Context

Use Prompts A–E together with:

- `AGENTS.md` and the repository security vibe-coding contract supplied to the agent.
- `PROJECT_CONTEXT.md`.
- `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`.
- `docs/00-context/engineering/DATABASE-SCHEMA.md` and approved schema record `docs/02-construction/implementation/UC-010/schema.json`.
- Immutable source `docs/01-inception/use-cases/uc-10-compare-products.md`.
- Security resource `docs/02-construction/security-resources/UC-010-security.json`.
- Confirmed configuration `docs/05-experiments/configurations/CONFIG-UC010-20261027-001.json` and compact security activation receipt.
- Frozen Figma dataset `resource/figma-design-dataset/clicon-v1-2026-09-21`, node `493:14714`, manifest SHA-256 `0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Existing UC-004/UC-005 catalog, UC-006 cart and UC-009 wishlist source/contracts; reuse them without copying their stores or changing their public response shapes.

External source provenance: the Figma snapshot was captured at `2026-09-21T22:30:00+07:00` from the mapping authorized solely by `docs/00-context/FIGMA-LINK-REVIEW.md`; generation uses only the checksum-valid offline dataset. Google Sheets is not applicable.

Priority:

1. Approved immutable UC-010 behavior, HTTP statuses, business fields and exact safe messages, automatically mapped to the project-wide response envelopes.
2. Prompt E Security Requirements.
3. Project rules, approved database schema and existing source architecture.
4. Frozen Figma visual contract.
5. Existing source-code conventions.

Generate source code only under `finalsource/`. Invoke the secure NestJS and React implementation skills for affected layers. Do not create or run functional tests or test cases. Do not edit the immutable UC or frozen Figma dataset. Preserve current cart, wishlist and catalog contracts, avoid unrelated refactors, capture generation/repair telemetry through `$audit-generation-metrics`, complete the bounded repair loop, pass the Docker Compose v2 runtime gate with current rebuilt images, and record the frozen final source hash.
