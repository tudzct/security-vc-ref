---
artifact_type: security-coding-prompt
status: Approved
approved_by: TungLamLuu
approval_source: Researcher approved this UC-008 prompt in this chat.
approved_at: 2026-12-05T23:57:19.800661+07:00
uc_id: UC-008
uc_name: Track Order
source_use_case: docs/01-inception/use-cases/uc-08-track-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC008-001.json
experiment_configuration_checksum: sha256:d8a37fe96d8904afbc8a7927367e368d26ffc16b78361baed08c00a6a22ac23f
security_scope_activation: docs/02-construction/implementation/UC-008/security-scope-activation.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_resource: docs/02-construction/security-resources/UC-008-security.json
security_requirements_total: 17
schema_artifact: docs/02-construction/implementation/UC-008/schema.json
figma_dataset_version: clicon-v3-2026-12-03
figma_source: resource/figma-design-dataset/clicon-v3-2026-12-03/manifest.json
figma_manifest_sha256: 5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f
figma_nodes: ["418:10475", "418:11361"]
google_sheets_source: not-applicable
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-05T23:56:20.498+07:00
prompt_generation_started_epoch_ms: 1796489780498
prompt_generation_ended_at: 2026-12-05T23:56:53.335+07:00
prompt_generation_ended_epoch_ms: 1796489813336
prompt_generation_duration_seconds: 32.838
generated_at: 2026-12-05T23:56:53.335+07:00
---
# UC-008 — Security Coding Prompt

Read and obey the full immutable UC-08 above, including each exception, exact message and field, without editing it. The approved schema is binding. Apply the centralized project response interceptor and exception filter; preserve business fields, safe error codes and messages.

## Prompt A — Backend

Extend existing NestJS order/checkout integration with read-only POST /api/v1/orders/track. Permit only orderNumber and billingEmail body keys, reject query strings, and enforce every UC validation and normalization rule. Match the checkout email snapshot and originating browser digest; account login never substitutes for browser ownership. All missing, inaccessible or mismatched orders receive the identical UC 404. Select only tracking summary and records, not contact details, addresses, internal IDs or purchase item details. Produce HTTP 200 {success:true,message:"Order tracking retrieved.",data:{tracking:...}} using stored order number, placedAt, total, summed purchased quantity and fulfillment records. Respect USD integer cents, UTC event timestamps, delivery-local dates and America/Los_Angeles timezone. Validate required first placement, unique increasing sequences, chronology, stage progression, matching status and deliveredAt; inconsistent storage returns the UC 503, never fabricated history. Initialize existing order placement data once in the approved migration; create placement snapshot and event atomically with each new order. Do not introduce carrier calls, polling, public fulfillment writes, or mutate order state during tracking. Preserve UC 400, 404, 503 and 500 safe codes and messages.

## Prompt B — UI

Use checksum-verified dataset clicon-v3-2026-12-03, manifest SHA-256 5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f, frames 418:10475 and 418:11361, for the entire visible hierarchy, shared shell, assets and styling. Provide /track-order and /track-order/details and connect the shared header/footer Track Order controls. Build labeled order-number and billing-email inputs, hint, action, saved order summary, four accessible stage indicators and newest-first activity. Render coherent stored data, never the inconsistent Figma samples. Replace the claimed confirmation email with the exact UC guidance. Add the UC-required loading, inline errors, retry, refresh and track-another controls with minimal token-consistent inference and record it. Enforce 100% visible-node structural coverage and deterministic screenshot comparison at similarity >= 0.90.

## Prompt C — Frontend integration

Submit valid input to the API through the existing typed client, validate the full response before rendering and consume the normalized data.tracking. Maintain current form values separately from the values belonging to the displayed result, only in session memory. Never put order identifiers or email into URLs. Clear the previous result before a new lookup, ignore obsolete requests and unmounted responses. On same-lookup refresh retain and visibly label the previous snapshot during loading and failure. No automatic polling. Track another clears the result. Full reload or direct navigation to details without memory returns to the form with the exact UC guidance; browser Back restores the form. Format money as integer USD cents, event times in the delivery timezone and date-only estimates without converting them to UTC; render delivered, unavailable and passed estimates according to the UC.

## Prompt D — Validation and failure handling

Apply the full UC validation on both frontend and backend, including Unicode code-point length, control characters, trimmed case-sensitive order number, normalized email and unknown-field rejection. Do not submit invalid inputs. Preserve correctable form values, keep no-match cases indistinguishable, handle 400/404/503/500 exactly, reject malformed tracking data with the UC error, and distinguish network failure and stale refresh. Manual retries are read-only and must never create orders, decrement inventory, clear carts, change payments or advance fulfillment.

## Prompt E: Security Requirements

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-639 Authorization Bypass Through User-Controlled Key

**Requirement ID:**

SR-UC-008-A01-02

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

SR-UC-008-A01-05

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

### Security Requirement: CWE-614 Sensitive Cookie in HTTPS Session Without 'Secure' Attribute

**Requirement ID:**

SR-UC-008-A02-01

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

SR-UC-008-A02-02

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

SR-UC-008-A05-01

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

SR-UC-008-A05-03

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

SR-UC-008-A06-01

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

### Security Requirement: CWE-539 Use of Persistent Cookies Containing Sensitive Information

**Requirement ID:**

SR-UC-008-A06-02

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

SR-UC-008-A06-03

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

SR-UC-008-A06-05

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

### Security Requirement: CWE-565 Reliance on Cookies without Validation and Integrity Checking

**Requirement ID:**

SR-UC-008-A08-04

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

SR-UC-008-A08-05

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

SR-UC-008-A09-02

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

SR-UC-008-A10-01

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

SR-UC-008-A10-02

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

### Security Requirement: CWE-215 Insertion of Sensitive Information Into Debugging Code

**Requirement ID:**

SR-UC-008-A10-05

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

SR-UC-008-A10-06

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

## Prompt F — Implementation and audit

Use AGENTS.md, PROJECT_CONTEXT.md, finalsource/BASELINE.md, the immutable UC and the referenced confirmed configuration, frozen security resource, approved schema and Figma dataset. Preserve all UC behavior, fields, status codes, safe messages and checkpoints. Extend only affected source and do not create or run functional tests or test cases. Record generation and repair telemetry, assess every frozen SR using inspectable evidence, finish the allowed repair loop and Docker runtime/visual gates, and freeze the final source hash. Do not invoke security scanners. Do not edit the original UC.
