---
artifact_type: security-coding-prompt
status: Approved
approved_at: 2026-10-09T20:17:56.838+07:00
approved_by: NguyenCaoThiem
uc_id: UC-012
uc_name: View Upcoming Invoices List
source_use_case: docs/01-inception/use-cases/uc-12-view-upcoming-bills-list.md
security_resource: docs/02-construction/security-resources/UC-012-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-012/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CFG-UC012-20261009-001.json
experiment_configuration_checksum: sha256:66ca288ea95afed471bc4a4e1892e994fca60ad7c8b7f10761f9f3bd64282eb6
generated_at: 2026-10-09T20:16:00.448+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-09T20:14:51.934+07:00
prompt_generation_started_epoch_ms: 1791551691934
prompt_generation_ended_at: 2026-10-09T20:16:00.448+07:00
prompt_generation_ended_epoch_ms: 1791551760449
prompt_generation_duration_seconds: 68.515
figma_source: dataset 2026-10-07-003 / frame 108. Bills / node 66:5609 / manifest sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108
google_sheets_source: not-applicable
---

# UC-012 Security Coding Prompt - View Upcoming Invoices List

## Prompt A: Backend API

**Objective:** Build the protected bills-list API, owner-scoped query logic, approved schema/migration, response mapping, and safe server-side error handling.

Create `GET /api/v1/bills` by extending the existing NestJS application. With the existing global `/api` prefix, register the feature controller at `v1/bills`. Protect the endpoint with the existing `JwtAuthGuard`; derive `userId` only from the verified JWT request identity and never accept an owner identifier from a path, query, body, or header other than the authenticated token.

**REQUEST FORMAT:**

- Header: `Authorization: Bearer <access_token>`.
- No request body, path parameters, or query parameters.

Implement the feature in a new bills module with a thin controller, service, `Bill` TypeORM entity, allowlisted response DTOs, and the researcher-approved `docs/02-construction/implementation/UC-012/schema.json`. Add and register one reviewable TypeORM migration; keep `synchronize: false`.

Use the approved near-future definition: compute an inclusive UTC calendar-date interval from today through today plus 30 days. Query only `bills.user_id = verifiedJwtUserId` and `due_date` inside that interval. Use TypeORM parameter binding and order by `due_date ASC, id ASC`. Select only the response fields required below.

**DOMAIN SUCCESS PAYLOAD FROM THE IMMUTABLE UC:**

```json
{
  "data": [
    {
      "billId": 1,
      "userId": 1,
      "itemDescription": "Figma Yearly Plan",
      "logoUrl": "https://cdn.figma.com/logo.png",
      "dueDate": "2025-05-15",
      "lastChargeDate": "2024-05-14",
      "Amount": 150.00
    }
  ]
}
```

Preserve the uppercase business field `Amount`. Serialize MySQL `DECIMAL(19,4)` safely as a JSON number only after an explicit finite/range-safe conversion suitable for the approved monetary domain; do not perform floating-point arithmetic. Serialize dates as `YYYY-MM-DD` without timezone drift.

**NORMALIZED HTTP SUCCESS RESPONSE (HTTP 200):**

```json
{
  "success": true,
  "message": "Bills fetched successfully",
  "data": {
    "data": [
      {
        "billId": 1,
        "userId": 1,
        "itemDescription": "Figma Yearly Plan",
        "logoUrl": "https://cdn.figma.com/logo.png",
        "dueDate": "2025-05-15",
        "lastChargeDate": "2024-05-14",
        "Amount": 150.00
      }
    ]
  }
}
```

An empty result is a successful HTTP 200 response with `data.data = []`; do not convert it to an error.

**ERROR HANDLING:**

- Invalid, absent, or expired access token: preserve HTTP 401 and let the centralized exception filter produce `{ "success": false, "statusCode": 401, "message": "Unauthorized", "timestamp": "...", "path": "/api/v1/bills" }`.
- Database/query failure: throw `InternalServerErrorException("Failed to fetch bills")`; let the centralized filter produce HTTP 500 `{ "success": false, "statusCode": 500, "message": "Failed to fetch bills", "timestamp": "...", "path": "/api/v1/bills" }`.
- Do not log tokens, complete bill records, descriptions, dates, amounts, SQL, stack traces, or internal exception messages. Do not bypass the existing response interceptor or exception filter.

Implement no create/update/delete/pay endpoint, reminder, recurrence engine, external provider synchronization, or unrelated schema behavior.

## Prompt B: Frontend UI

**Objective:** Build the UC-012 Bills page accurately from the frozen design while adding only the UC-required states and controls documented by the reconstruction record.

- Use case: `UC-012 - View Upcoming Invoices List`.
- Page/component: `BillsPage` with reusable bill-list/row and state components.
- Technologies: existing React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios and existing authentication/application patterns.
- Frozen design: dataset `2026-10-07-003`, frame `108. Bills`, node `66:5609`, snapshot `resource/figma-design-dataset/2026-10-07-003/nodes/66-5609`.
- Manifest checksum: `sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108`.
- Reconstruction record: `docs/02-construction/implementation/UC-012/ui-mapping-decision.md`.

Reconstruct the entire visible 1440×1024 frame: dark sidebar and all navigation rows, active teal Bills item, date/notification/search header, `Upcoming Bills` title, rounded white bill card, headings, dividers, reference hierarchy, typography, spacing, colors, shadows, logo treatment, date tiles, descriptions, last-charge dates and amount chips. Reuse local frozen assets; do not retain short-lived remote Figma asset URLs.

Bind each returned bill to the UC fields. Render untrusted descriptions as React text. Accept `logoUrl` only when it is an `https:` URL; otherwise render a stable, accessible local fallback without injecting raw HTML or SVG. Provide descriptive image alt text without exposing private data.

Display the UC-required `Pay Now` button per bill using the frame's teal/rounded design tokens while keeping the amount visible. UC-012 defines no pay API or destination, so the control must not issue a request, mutate state, or invent navigation; expose it as an explicitly unavailable/disabled action with an accessible explanation.

Implement the missing visual states inside the same white card:

- Loading: row-shaped skeletons or a spinner, with accessible busy/status semantics.
- Empty: exact researcher-approved message `You don't have any bills due soon.` and a token-consistent link to the approved `/bills/new` route.
- Error: `Unable to load invoice list. Please try again.` at the list location, no bill rows, and a retry control for the same GET request.

Register `/bills` in the existing router/navigation. Register `/bills/new` as a minimal, accessible destination that clearly states bill creation is not available in UC-012 and provides navigation back to `/bills`; do not create a form, persistence call, or create-bill API.

Treat the frozen dataset as the complete populated-state visual contract. UC-backed controls are functional only to the extent specified above; all other Figma-only controls remain visual-only unless existing shared application behavior already supports them. Complete runtime visual QA with 100% visible-group coverage and deterministic perceptual similarity `>= 0.90`. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Fetch and display the authenticated application user's upcoming bills through the existing typed API client.

Implement typed state equivalent to:

- `bills: Bill[]`
- `isLoading: boolean`
- `error: string | null`

Implement `fetchUpcomingBills()` and call `GET /api/v1/bills` through the existing Axios client and authentication mechanism. Do not manually log or persist the token and do not accept a client-provided `userId`.

Consume the normalized response envelope. In the Axios response object, the envelope is `response.data`, the immutable UC domain payload is `response.data.data`, and the bill array is `response.data.data.data`. Validate the expected object/array shape at the trust boundary before setting state; malformed success data enters the same safe error state rather than being rendered.

On success:

1. Set `bills` to the validated array in server-provided order.
2. Set `error = null`.
3. If the array is empty, render the exact approved empty-state message and `/bills/new` link.
4. Never use `userId` from the response to authorize, filter, or scope another request.

Do not add pagination, client-selected sorting/filtering, payment behavior, creation behavior, or API endpoints absent from UC-012.

## Prompt D: Validation and Error Handling

**Objective:** Complete loading, empty, malformed-response, authentication-error and server-error behavior safely.

In `fetchUpcomingBills()`:

- Before the request: set `isLoading = true` and clear stale errors.
- On completion: set `isLoading = false` on every success or exception path using reliable cleanup.
- While loading: render the approved spinner/skeleton, mark the region busy, suppress stale list/error content, and prevent duplicate retry requests.
- On HTTP 401, HTTP 500, network failure, or malformed normalized success data: clear stale bill rows and set the exact UI message `Unable to load invoice list. Please try again.`.
- Retry only the same idempotent GET operation.
- Do not expose backend details, stack traces, URLs containing credentials, raw Axios errors, response bodies, or tokens.

No client-side form validation is required because UC-012 is read-only. Validate only the response structure and safe `https:` logo URLs; backend authentication and ownership remain authoritative.

## Prompt E: Security Requirements

**Objective:** Apply the frozen 21-record UC-012 security coding resource exactly. The following projection is generated from the canonical OWASP 2025 CWE/MITRE catalog and must not be paraphrased, shortened, translated, merged, split or extended.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-862 Missing Authorization

**Requirement ID:**

SR-UC-012-A01-01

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

### Security Requirement: CWE-547 Use of Hard-coded, Security-relevant Constants

**Requirement ID:**

SR-UC-012-A02-05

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

### Security Requirement: CWE-523 Unprotected Transport of Credentials

**Requirement ID:**

SR-UC-012-A04-04

**SEC ID:**

SEC-A04-04

**OWASP category:**

A04:2025 Cryptographic Failures

**CWE:**

CWE-523 Unprotected Transport of Credentials (https://cwe.mitre.org/data/definitions/523.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

Login pages do not use adequate measures to protect the user name and password while they are in transit from the client to the server.

**Static-review scope (study):**

Inspect supplied HTTPS/TLS configuration for login and credential transmission; do not infer live deployment settings without evidence.

**Preferred mitigation (MITRE Potential Mitigations #1 (Operation; System Configuration).):**

Enforce SSL use for the login page or any page used to transmit user credentials or other sensitive information. Even if the entire site does not use SSL, it MUST use SSL for login. Additionally, to help prevent phishing attacks, make sure that SSL serves the login page. SSL allows the user to verify the identity of the server to which they are connecting. If the SSL serves login page, the user can be certain they are talking to the proper end system.
A phishing attack would typically redirect a user to a site that does not have a valid trusted server certificate issued from an authorized supplier.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Operation; System Configuration

Enforce SSL use for the login page or any page used to transmit user credentials or other sensitive information. Even if the entire site does not use SSL, it MUST use SSL for login. Additionally, to help prevent phishing attacks, make sure that SSL serves the login page. SSL allows the user to verify the identity of the server to which they are connecting. If the SSL serves login page, the user can be certain they are talking to the proper end system.
A phishing attack would typically redirect a user to a site that does not have a valid trusted server certificate issued from an authorized supplier.

### Security Requirement: CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')

**Requirement ID:**

SR-UC-012-A05-01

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

SR-UC-012-A05-03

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

SR-UC-012-A06-01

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

SR-UC-012-A06-03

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

SR-UC-012-A06-05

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

SR-UC-012-A07-01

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

SR-UC-012-A08-03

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

### Security Requirement: CWE-117 Improper Output Neutralization for Logs

**Requirement ID:**

SR-UC-012-A09-01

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

SR-UC-012-A09-02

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

SR-UC-012-A09-03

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

SR-UC-012-A10-01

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

SR-UC-012-A10-02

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

SR-UC-012-A10-04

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

SR-UC-012-A10-05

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

SR-UC-012-A10-06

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

### Security Requirement: CWE-276 Incorrect Default Permissions

**Requirement ID:**

SR-UC-012-A01-07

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

### Security Requirement: CWE-1329 Reliance on Component That is Not Updateable

**Requirement ID:**

SR-UC-012-A03-01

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

### Security Requirement: CWE-1021 Improper Restriction of Rendered UI Layers or Frames

**Requirement ID:**

SR-UC-012-A06-06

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

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Implementation Context

Use Prompts A-E together with:

- `AGENTS.md`
- `PROJECT_CONTEXT.md`
- `finalsource/BASELINE.md`
- `docs/00-context/engineering/DATABASE-SCHEMA.md`
- `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`
- `docs/01-inception/use-cases/uc-12-view-upcoming-bills-list.md`
- `docs/02-construction/implementation/UC-012/schema.json` (Approved)
- `docs/02-construction/security-resources/UC-012-security.json`
- `docs/02-construction/implementation/UC-012/ui-mapping-decision.md`
- frozen Figma dataset `2026-10-07-003`, node `66:5609`, frame `108. Bills`

External-source provenance: Figma file key `7lyW3RmfX2jUM2VI6XdHK9`, node `66:5609`, captured at `2026-08-14T10:10:00+07:00`, retained in checksum-valid dataset `2026-10-07-003`. Google Sheets is not applicable.

Priority:

1. Immutable UC-012 behavior, HTTP statuses, business fields and researcher-resolved empty message, automatically mapped to the project success/error envelopes.
2. Prompt E Security Requirements.
3. Approved UC-012 schema, project rules and secure backend/frontend skill contracts.
4. Frozen Figma design and autonomous reconstruction record.
5. Existing source conventions where they do not weaken higher-priority requirements.

Extend the existing application; preserve all earlier feature work and unrelated user changes. Invoke the NestJS and React secure-build skills for affected source. Generate source code only. Do not create or run functional tests or test cases. Run permitted lint, TypeScript and production-build checks. Record first-pass generation/audit telemetry before any repair, use bounded evidence-driven repair prompts, rebuild the Docker Compose images from current source, perform the bounded UC trigger/main/success/exception runtime smoke evidence, and freeze the final source hash only after the runtime gate passes. Do not invoke or reintroduce security scanners.
