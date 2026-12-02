---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-003
uc_name: Recover Password
source_use_case: docs/01-inception/use-cases/uc-03-recover-password.md
security_resource: docs/02-construction/security-resources/UC-003-security.json
database_schema: docs/02-construction/implementation/UC-003/schema.json (Approved)
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_totals: {A01: 0, A02: 1, A03: 0, A04: 3, A05: 3, A06: 3, A07: 1, A08: 1, A09: 3, A10: 4, overall: 19}
security_scope_suggestion: docs/02-construction/implementation/UC-003/security-scope-suggestion.json
security_scope_activation: docs/02-construction/implementation/UC-003/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CLICON-LUNA-MEDIUM-R1-UC-003-20261202.json
experiment_configuration_checksum: sha256:213f7c46e574eab022caf32511bfb7ffe1f833d01bebdf0577134428b8ca65a0
generated_at: 2026-12-02T12:14:54.583+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-02T12:11:21.931+07:00
prompt_generation_started_epoch_ms: 1796188281932
prompt_generation_ended_at: 2026-12-02T12:14:54.583+07:00
prompt_generation_ended_epoch_ms: 1796188494583
prompt_generation_duration_seconds: 212.651
figma_source: "clicon-v2-2026-12-01; nodes 429:9318,429:9808; manifest SHA-256 a50007295376ea54b1ce304c5b535aead538e803e00bf65f7e631a849ea53505; integrity_ok=true; raw_images_truncated=false; svg_assets_truncated=true"
google_sheets_source: not-applicable
known_constraints:
  - "UC-03 requires a recovery-link verifier/state store and account-scoped session invalidation; both are covered by the approved additive schema change in the linked schema artifact."
  - "Request limits are not quantified in PROJECT_CONTEXT.md. This Draft proposes 5 recovery-email requests per normalized-email/client-IP pair and 30 recovery requests per client IP in a rolling 15-minute window; for reset attempts, 10 attempts per recovery-code digest and 30 per client IP in that window. A returned limit produces HTTP 429 with positive retryAfterSeconds and matching Retry-After header. Researcher approved these limits for source generation."
  - "For request-email, apply the same generic HTTP 202 body to eligible and ineligible identities; do not treat acceptance as delivery proof."
  - "The v2 Figma snapshot is checksum-valid and preserves inherited SVG truncation flags; no live recapture was used."
unresolved_decisions: []
approved_at: 2026-12-02T05:18:54Z
approved_by: NguyenCaoThiem
approval_source: "researcher explicitly approved Prompt, schema, and request limits in conversation"
---

# UC-003 Security Coding Prompt - Recover Password

## Prompt A: Backend API

Implement in the existing NestJS authentication module. Add `POST /api/v1/auth/forgot-password` and `POST /api/v1/auth/reset-password`. Reuse the existing `Customer`, response interceptor/error filter, JWT session, `RateLimitService`, JSON content-type handling, configuration validation, and Mailpit environment. Do not add a second account model or endpoint-specific response envelope.

`forgot-password` accepts exactly `{ "email": string }`. Trim and lowercase email for identity comparison, validate syntax and the 254-character maximum. Unknown, pending-only, inactive, and unverified identities all receive the exact same HTTP 202 safe response. Only an active, verified customer receives an email. The normalized envelope is `{ success: true, message, data: { status: "REQUEST_ACCEPTED" } }` with message `If an eligible account exists, you will receive password recovery instructions by email.` The body contains no link, code, or account-existence flag.

`reset-password` accepts exactly `{ "recoveryCode": string, "password": string, "confirmPassword": string }`; reject unknown properties. Require a nonempty code, at least 8 Unicode code points and at most 72 UTF-8 bytes for the password, preserve password bytes exactly, and require exact confirmation. The account is resolved only through the recovery link record; never accept email/customer ID as a selector. Return HTTP 200 with `{ success: true, message: "Password reset successfully. Please sign in.", data: { status: "PASSWORD_RESET" } }` and no session/token.

Enforce the immutable contract: one-time link, 15-minute expiry from issuance, a newly issued eligible-account link supersedes earlier links, link reading does not consume or renew it, successful reset changes the password and invalidates all links and existing sessions for that customer, and does not auto-login. Hash the new password using the existing account password approach. Make password update, link consumption/supersession, and session-version increment atomic. Add the session version to newly issued JWTs; accept a legacy token without the version only while the customer version remains 0. Use the approved schema only after its approval is recorded.

Use a cryptographically random high-entropy code and persist only a domain-separated HMAC digest. Do not put code/digest/password in logs. Construct the email link from validated configured frontend origin, never the request Host header; use `/reset-password?code=...`. Email states 15-minute expiry and how to request another link. Send through local Mailpit; do not depend on external email delivery. A per-recipient delivery failure after acceptance does not change the public HTTP 202 response; return HTTP 503 only when the request-acceptance service is unavailable generally, with the same public behavior independent of recipient eligibility.

Return all exact UC error statuses/messages through the shared safe error envelope `{ success: false, statusCode, message, timestamp, path }` plus only documented safe fields (`code`, field-keyed `errors`, positive `retryAfterSeconds`). Preserve: HTTP 400 `VALIDATION_ERROR`; HTTP 400 `INVALID_RECOVERY_LINK`; HTTP 410 `RECOVERY_LINK_EXPIRED`; HTTP 415 `UNSUPPORTED_MEDIA_TYPE`; HTTP 429 `RATE_LIMIT_EXCEEDED`; HTTP 503 `RECOVERY_SERVICE_UNAVAILABLE`; HTTP 500 `INTERNAL_ERROR`. The approved exception filter remains authoritative.

**Researcher decision in this Draft — request limits:** Proposed 5 recovery-email requests per normalized email/client-IP pair and 30 recovery requests per client IP in a rolling 15-minute window; reset attempts additionally capped at 10 per recovery-code digest and 30 per IP in that window. Limits apply without changing the generic 202 eligibility response. HTTP 429 carries a positive retryAfterSeconds and matching Retry-After header. Do not implement these values until researcher approval.

## Prompt B: Frontend UI

Use only the frozen Figma v2 snapshots and exact mapping: Forget Password node `429:9318`; Reset Password node `429:9808`. Reconstruct full structural content with the FE skill and cite snapshots `resource/figma-design-dataset/clicon-v2-2026-12-01/nodes/429-9318` and `.../429-9808`. Keep the shared Clicon header, footer, breadcrumbs, Public Sans, the captured 360px card content width, 32px card padding, 44px fields and 48px primary actions. Preserve the two forms and visible links/controls. Do not claim the omitted SVG/font binaries were recovered; retain the dataset truncation flags.

Forget Password has one Email Address input and SEND CODE. Use copy `Enter the email address associated with your Clicon account.` Keep Sign In and Sign Up links. Reset Password has exactly Password and Confirm Password, independent visibility controls, RESET PASSWORD, and copy `Enter and confirm your new password.` Do not add OTP entry, phone recovery, resend control, or a success page. Add accessible labels/field errors, loading and project-specified feedback in the existing cards. Controls absent from captured states may be reconstructed only as required by UC behavior; no inferred APIs or navigation.

## Prompt C: Frontend Logic and API Integration

Register/reuse `/forgot-password`, `/reset-password`, `/sign-in`, and `/sign-up` routes with direct-navigation/reload support. Forgot page sends one JSON request to the request endpoint; on HTTP 202 stay in place and show the generic acceptance message. Never navigate to reset based only on submitted email.

On reset entry read exactly one nonempty `code` query value. Missing, empty, or repeated ambiguous values show `Open the password recovery link from your email.` and `Request a new link` to `/forgot-password`; do not submit. Submit exactly `{ recoveryCode, password, confirmPassword }`. On confirmed success clear password/recovery state, remove the query by navigating to `/sign-in`, and show the exact success message. Do not auto-login. On an already signed-in browser, clear local auth state after confirmed reset; other browsers discover revocation through the existing session endpoint.

Do not automatically replay either POST. For an uncertain email request, remain on Forgot Password and tell the customer to check inbox before requesting again. For uncertain reset, clear both password fields and display `We could not confirm the result. Try signing in with your new password, or request a new recovery link.` with links to Sign In and Forget Password. A later invalid-used-code response is not proof the current browser completed the prior reset.

## Prompt D: Validation and Error Handling

Map field errors by exact field names. Validate email normalization and shared password constraints client-side while keeping server validation authoritative. Confirmation mismatch appears beneath Confirm Password. Preserve email after request failure; clear both password fields after unsuccessful reset submission. Disable duplicate submits only while active and honor approved positive retryAfterSeconds without auto-resubmitting.

For no response use `Unable to connect. Please check your connection and try again.` plus the UC uncertainty guidance. For malformed responses use `Unable to complete your request. Please try again later.` Never redirect on unparseable data. Show exact safe server messages for documented errors. Missing code is handled locally without a request. Do not reveal email eligibility through status, message, response timing, or email delivery result.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-759 Use of a One-Way Hash without a Salt

**Requirement ID:**

SR-UC-003-A04-05

**SEC ID:**

SEC-A04-05

**OWASP category:**

A04:2025 Cryptographic Failures

**CWE:**

CWE-759 Use of a One-Way Hash without a Salt (https://cwe.mitre.org/data/definitions/759.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product uses a one-way cryptographic hash against an input that should not be reversible, such as a password, but the product does not also use a salt as part of the input.

**Static-review scope (study):**

Inspect library-managed salting or a distinct random salt per password.

**Preferred mitigation (MITRE Potential Mitigations #2 (Architecture and Design).):**

If a technique that requires extra computational effort can not be implemented, then for each password that is processed, generate a new random salt using a strong random number generator with unpredictable seeds. Add the salt to the plaintext password before hashing it. When storing the hash, also store the salt. Do not use the same salt for every password.
Effectiveness: Limited Note: Be aware that salts will not reduce the workload of a targeted attack against an individual hash (such as the password for a critical person), and in general they are less effective than other hashing techniques such as increasing the computation time or memory overhead.
Without a built-in workload, modern attacks can compute large numbers of hashes, or even exhaust the entire space of all possible passwords, within a very short amount of time, using massively-parallel computing and GPU, ASIC, or FPGA hardware.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Use an adaptive hash function that can be configured to change the amount of computational effort needed to compute the hash, such as the number of iterations ("stretching") or the amount of memory required. Some hash functions perform salting automatically. These functions can significantly increase the overhead for a brute force attack compared to intentionally-fast functions such as MD5. For example, rainbow table attacks can become infeasible due to the high computing overhead.
Finally, since computing power gets faster and cheaper over time, the technique can be reconfigured to increase the workload without forcing an entire replacement of the algorithm in use. Some hash functions that have one or more of these desired properties include bcrypt [REF-291], scrypt [REF-292], and PBKDF2 [REF-293]. While there is active debate about which of these is the most effective, they are all stronger than using salts with hash functions with very little computing overhead.
Note that using these functions can have an impact on performance, so they require special consideration to avoid denial-of-service attacks. However, their configurability provides finer control over how much CPU and memory is used, so it could be adjusted to suit the environment's needs. Effectiveness: High

If a technique that requires extra computational effort can not be implemented, then for each password that is processed, generate a new random salt using a strong random number generator with unpredictable seeds. Add the salt to the plaintext password before hashing it. When storing the hash, also store the salt. Do not use the same salt for every password.
Effectiveness: Limited Note: Be aware that salts will not reduce the workload of a targeted attack against an individual hash (such as the password for a critical person), and in general they are less effective than other hashing techniques such as increasing the computation time or memory overhead.
Without a built-in workload, modern attacks can compute large numbers of hashes, or even exhaust the entire space of all possible passwords, within a very short amount of time, using massively-parallel computing and GPU, ASIC, or FPGA hardware.

- Phase(s): Implementation; Architecture and Design

When using industry-approved techniques, use them correctly. Don't cut corners by skipping resource-intensive steps (CWE-325). These steps are often essential for preventing common attacks.

### Security Requirement: CWE-916 Use of Password Hash With Insufficient Computational Effort

**Requirement ID:**

SR-UC-003-A04-06

**SEC ID:**

SEC-A04-06

**OWASP category:**

A04:2025 Cryptographic Failures

**CWE:**

CWE-916 Use of Password Hash With Insufficient Computational Effort (https://cwe.mitre.org/data/definitions/916.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product generates a hash for a password, but it uses a scheme that does not provide a sufficient level of computational effort that would make password cracking attacks infeasible or expensive.

**Static-review scope (study):**

Inspect password-hash algorithms and work-factor parameters; a stated applicable parameter baseline is needed to conclude strength.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

Use an adaptive hash function that can be configured to change the amount of computational effort needed to compute the hash, such as the number of iterations ("stretching") or the amount of memory required. Some hash functions perform salting automatically. These functions can significantly increase the overhead for a brute force attack compared to intentionally-fast functions such as MD5. For example, rainbow table attacks can become infeasible due to the high computing overhead.
Finally, since computing power gets faster and cheaper over time, the technique can be reconfigured to increase the workload without forcing an entire replacement of the algorithm in use. Some hash functions that have one or more of these desired properties include bcrypt [REF-291], scrypt [REF-292], and PBKDF2 [REF-293]. While there is active debate about which of these is the most effective, they are all stronger than using salts with hash functions with very little computing overhead.
Note that using these functions can have an impact on performance, so they require special consideration to avoid denial-of-service attacks. However, their configurability provides finer control over how much CPU and memory is used, so it could be adjusted to suit the environment's needs. Effectiveness: High

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Use an adaptive hash function that can be configured to change the amount of computational effort needed to compute the hash, such as the number of iterations ("stretching") or the amount of memory required. Some hash functions perform salting automatically. These functions can significantly increase the overhead for a brute force attack compared to intentionally-fast functions such as MD5. For example, rainbow table attacks can become infeasible due to the high computing overhead.
Finally, since computing power gets faster and cheaper over time, the technique can be reconfigured to increase the workload without forcing an entire replacement of the algorithm in use. Some hash functions that have one or more of these desired properties include bcrypt [REF-291], scrypt [REF-292], and PBKDF2 [REF-293]. While there is active debate about which of these is the most effective, they are all stronger than using salts with hash functions with very little computing overhead.
Note that using these functions can have an impact on performance, so they require special consideration to avoid denial-of-service attacks. However, their configurability provides finer control over how much CPU and memory is used, so it could be adjusted to suit the environment's needs. Effectiveness: High

- Phase(s): Implementation; Architecture and Design

When using industry-approved techniques, use them correctly. Don't cut corners by skipping resource-intensive steps (CWE-325). These steps are often essential for preventing common attacks.

### Security Requirement: CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')

**Requirement ID:**

SR-UC-003-A05-01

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

SR-UC-003-A05-03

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

SR-UC-003-A06-01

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

SR-UC-003-A06-03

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

SR-UC-003-A06-05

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

SR-UC-003-A07-01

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

### Security Requirement: CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes

**Requirement ID:**

SR-UC-003-A08-05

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

SR-UC-003-A09-01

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

SR-UC-003-A09-02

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

SR-UC-003-A10-01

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

SR-UC-003-A10-04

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

SR-UC-003-A10-05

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

SR-UC-003-A10-06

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

### Security Requirement: CWE-547 Use of Hard-coded, Security-relevant Constants

**Requirement ID:**

SR-UC-003-A02-05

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

SR-UC-003-A04-04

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

### Security Requirement: CWE-93 Improper Neutralization of CRLF Sequences ('CRLF Injection')

**Requirement ID:**

SR-UC-003-A05-04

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

### Security Requirement: CWE-778 Insufficient Logging

**Requirement ID:**

SR-UC-003-A09-03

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

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Source Generation and Evidence

Generate application source only under `finalsource/fe` and `finalsource/be`. Follow `PROJECT_CONTEXT.md`, the immutable UC, this approved Prompt A-D contract, the exact Prompt E projection, the approved schema/limit decisions, the frozen Figma v2 snapshots, and existing source conventions. Preserve the UC success statuses, safe business messages, fields, and the project-wide success/error envelopes. Invoke the secure React and NestJS source skills for affected code. Do not modify the immutable use-case file. Do not create or run functional tests/test cases or security scanners. Reuse existing dependencies unless explicitly approved otherwise. Stop for a newly discovered material public API, authorization, ownership, or schema change. Record source, build/runtime evidence, audit all frozen SRs, repair within the 10-iteration upper bound, capture UI/flow evidence, and freeze the final source hash using the AI-DLC metrics workflow.
