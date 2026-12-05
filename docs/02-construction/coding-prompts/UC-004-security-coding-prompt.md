---
artifact_type: security-coding-prompt
status: Approved
approved_by: TungLamLuu
approved_at: 2026-12-03T23:33:18.084382+07:00
approval_source: researcher requested continuation with the previously approved prompt
continuation_prior_run: RUN-UC004-004
continuation_scope: not an independent clean-baseline comparison
schema_artifact: docs/02-construction/implementation/UC-004/schema.json
uc_id: UC-004
uc_name: Browse, Search and Filter Products
source_use_case: docs/01-inception/use-cases/uc-04-browse-search-filter-products.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC004-005.json
experiment_configuration_checksum: sha256:f2faff7c0e96b612660f7b43a7c2c1f411c7e7d3fba4879b26001cb8295b4385
security_scope_activation: docs/02-construction/implementation/UC-004/security-scope-activation.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_resource: docs/02-construction/security-resources/UC-004-security.json
security_requirements_total: 8
figma_dataset_version: clicon-v3-2026-12-03
figma_source: resource/figma-design-dataset/clicon-v3-2026-12-03/manifest.json
figma_manifest_sha256: 5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f
figma_nodes: ["391:4117"]
google_sheets_source: not-applicable
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-03T23:30:50.775+07:00
prompt_generation_started_epoch_ms: 1796315450776
prompt_generation_ended_at: 2026-12-03T23:31:27.188+07:00
prompt_generation_ended_epoch_ms: 1796315487188
prompt_generation_duration_seconds: 36.412
---

# UC-004 Security Coding Prompt

The immutable UC below supplies every functional and safe-message detail. Preserve its exact business fields, HTTP statuses and message semantics. Apply project-wide response normalization through the shared interceptor and filter, preserving the UC's safe error codes and field-specific errors. Do not edit the UC or the Figma dataset.

## Prompt A — Backend API

Extend the existing NestJS application with public GET /api/v1/catalog/filters and GET /api/v1/products. Implement the UC's exact accepted query forms, validation, published-product filtering, substring search, AND/OR filter combination, sorting, page clamping, returned fields, safe errors and envelopes. Use parameterized database queries and explicit response selection. Preserve stable ordering and coherent count/items. Propose the catalog data schema downstream before entity or migration changes.

## Prompt B — Frontend UI

Build /shop using the existing React shell, router and client. Reconstruct all visible nodes from frozen Figma dataset `clicon-v3-2026-12-03`, manifest SHA-256 `5b891f37849f7e4768e11800da8243adc690ebabe6d36e5675ca8a04acfdd51f`, node `391:4117` and linked child captures. Use the local assets, reference and design context. Render the complete shared page, sidebar, search, sort, active chips, result count, product grid and pagination. Implement the UC's accessible controls and loading, empty, invalid and unavailable states. Keep other use-case actions visual-only or disabled unless already integrated; do not invent a rating selector. Follow UC behavior rather than example design data. Verify full visible-node coverage and the required deterministic visual similarity.

## Prompt C — Frontend Logic and API Integration

Implement all main and alternative flows below: separate draft and applied state; encode URL state and restore on browser navigation; synchronize slider, price presets and inputs; reset pagination on criteria changes; remove individual chips; support rating=5 from URLs; clamp returned pages without another request; and ensure older requests cannot overwrite newer state. Respect the distinct local and header search semantics. Consume only the actual normalized API responses, never fabricated results.

## Prompt D — Validation and Error Handling

Enforce the UC's exact query shapes, Unicode and price limits, scalar duplicate prohibition, valid slugs and presets. Server validation is authoritative. Preserve the requested state on service failures, distinguish failures from successful empty results, map field errors to controls and support retry. Implement all specified status codes and safe messages, including malformed responses and offline state. Ensure keyboard access, labels and count announcements.

## Prompt E — Security Requirements

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-89 Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')

**Requirement ID:**

SR-UC-004-A05-01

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

SR-UC-004-A05-03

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

### Security Requirement: CWE-602 Client-Side Enforcement of Server-Side Security

**Requirement ID:**

SR-UC-004-A06-05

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

### Security Requirement: CWE-532 Insertion of Sensitive Information into Log File

**Requirement ID:**

SR-UC-004-A09-02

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

SR-UC-004-A10-01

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

SR-UC-004-A10-02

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

SR-UC-004-A10-05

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

SR-UC-004-A10-06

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


## Prompt F — Implementation and Evidence

Use only the existing finalsource/fe and finalsource/be applications, project stack rules and frozen inputs. Do not generate or run functional tests or test cases. Implement only the UC-defined behavior. After first-pass source generation, persist the mandatory immutable security audit, perform bounded evidence-driven repairs, rebuild and verify the current-source Docker runtime, collect UI and flow evidence, and freeze the source hash and canonical metrics only after all required gates pass.

## Immutable UC Input — Exact Functional Authority

# UC-04: Browse, Search and Filter Products

## Functional Use-Case Specification

USE CASE SPECIFICATION

Use Case Name:

Browse, Search and Filter Products

Description:

- Allows a visitor or customer to find products by browsing the catalog, entering a search phrase, combining filters, choosing a sort order, and navigating result pages.
- These actions form one goal: obtaining a relevant product list. Viewing full product details, adding to cart, managing a wishlist, comparing products, and checkout belong to separate use cases.
- Filter combination rules, search matching, sort options beyond the visible selection, URL behavior, and API contracts below are project decisions. The referenced Figma frame supplies the desktop controls and layout.

Primary Actor:

Visitor or signed-in Customer.

Preconditions:

- The application exposes the public `/shop` route, including direct navigation and reload.
- The catalog has published-product records and category, brand, and tag reference data. An empty catalog remains a valid state.
- Both public API endpoints use the shared Clicon success/error envelopes. No account or existing session is required.

Postconditions:

- Success: The current product page, matching-result count, applied filters, sort order, and pagination reflect the accepted request. The URL represents the applied state and can be reopened.
- Failure: No catalog, account, cart, or wishlist data changes. The page shows an actionable error rather than incorrectly displaying a successful empty result.

Main Flow:

1. The visitor opens `/shop`, optionally with supported query parameters.
2. The frontend loads available filter options and requests products for the URL state. With no query, use no filters, Most Popular sorting, and page 1.
3. The system displays the filter sidebar, local search box, Sort by dropdown, Active Filters, result count, product grid, and pagination.
4. The visitor submits a search phrase and/or changes category, price, brand, or tag selections.
5. The frontend validates the proposed state, applies it, resets page to 1, and requests the matching products.
6. The backend applies the documented matching and filter rules, orders the result, and returns one page plus pagination metadata.
7. The frontend displays returned products and the total number of matches, updates filter chips and the URL, and keeps controls synchronized.
8. The visitor may change sort order or navigate a result page. A sort change resets page to 1; a page change preserves all search/filter/sort criteria.
9. The visitor can remove an applied-filter chip to broaden the results without clearing unrelated criteria.

Alternative Flow:

A.1 — Search from the shared header

- Submitting the header search navigates to `/shop?q=<encoded phrase>` with other filters cleared, default sorting, and page 1. Local Shop search preserves existing filters.
- An empty or whitespace-only phrase removes the search constraint and browses the remaining criteria.

A.2 — Combine and remove filters

- Select at most one category. Multiple brands match any selected brand; multiple tags match any selected tag. Different filter groups are combined with AND.
- The category chip's remove action clears the category. Each brand/tag chip clears only that item. Removing the price chip clears both price bounds. Removing the search chip clears the applied phrase.
- All filter/search changes reset page to 1. The frontend derives chips from applied state, not from example text in Figma.

A.3 — Price presets and custom range

- The slider, Min price/Max price inputs, and preset choices represent the same price range. Selecting a preset updates the other controls.
- Custom edits replace the preset selection; they do not add a second price constraint. Empty bounds mean unbounded; All Price clears both bounds.
- Apply numeric input on Enter or when focus leaves the price-input group, provided both current values are valid. Apply the slider when the user finishes dragging or commits a keyboard adjustment.

A.4 — Restore navigation state

- Browser Back/Forward, direct URL entry, and reload restore the query and fetch the corresponding result. Draft text that was never submitted is not treated as an applied search.

A.5 — Rating chip from a shared URL

- Figma shows a `5 Star Rating` chip but no rating selector in the inspected sidebar. Support optional `rating=5` in a shared URL, display that removable chip, and match products whose unrounded average rating is exactly 5 with at least one review.
- No new rating selector is added to this screen. This URL behavior is a project interpretation of the observed chip, not confirmed prototype behavior.

Exception Flow:

E.1 — Invalid query or price range

- Invalid price input or minimum greater than maximum displays feedback near the range controls and is not applied.
- Invalid API query parameters return HTTP 400 `VALIDATION_ERROR` with field-keyed messages. Unknown category/brand/tag slugs are validation errors, not empty-result matches.
- For an invalid direct URL, show the error with `Reset filters`, which restores `/shop`. Do not silently apply a different subset of the invalid request.

E.2 — No matching products

- Return HTTP 200 with an empty `items` array and zero result count. Retain the applied filters and show `No products match your search. Try changing your filters.`
- Hide pagination when there are no results. Provide `Reset filters` to remove search/filters and restore default sort/page. This feedback/action is a project UI supplement.

E.3 — Page no longer exists

- If a valid requested page exceeds the last available page, return the last page and its actual page number. If there are no matches, return page 1 with totalPages 0.
- The frontend replaces the URL page with the returned page without issuing a redundant request. This handles a catalog that changes between requests.

E.4 — Product or filter-options service failure

- Return HTTP 503 `CATALOG_UNAVAILABLE` for known catalog-service unavailability and HTTP 500 `INTERNAL_ERROR` for unexpected failures.
- A failed filter-options load shows a retry state before interactive browsing; do not fabricate options. A failed product query preserves the requested controls and shows retry feedback in the results area.
- Previously displayed products may remain only if clearly labelled as previous results; do not present their count as the count of the failed new query.

E.5 — Overlapping requests

- When the visitor changes criteria quickly, only the response associated with the latest applied state can update the grid/count/URL. An older response must not overwrite the latest selection.

UI Integration:

- Main source: `07_Shop Page`, node `391:4117`, desktop frame 1920 × 3084.
  https://www.figma.com/design/LEzMSML2K1XeZAxmvNvEYm/Clicon---eCommerce-Marketplace-Website-Figma-Template--Community---Community---Copy-?node-id=391-4117
- Metadata for the main frame and design context/screenshots for the following subnodes were inspected live on 2026-09-18. A complete immutable design release, mobile layout, open dropdown variants, and loading/error variants are not claimed by this UC.

| Observed region | Exact node | Integration |
| --- | --- | --- |
| Filter sidebar | `394:7680` | Category radios, price slider/inputs/presets, brand checkboxes, selectable tags |
| Search and Sort by | `391:6927` | Search for anything...; visible selection Most Popular |
| Active Filters and Results | `394:7723` | Removable chips and dynamic matching-result count |
| Representative product card | `394:7726` | Image, rating stars/count, title, price, badge |
| Pagination | `478:11898` | Previous/next arrows and numbered pages |

- Desktop content width is 1320 px: sidebar 312 px, gap 24 px, results area 984 px. The grid has four columns of 234 px cards with 16 px gaps; the reference shows 24 cards per page.
- Preserve Public Sans, orange active controls (`#FA8232`), blue product prices (`#2DA5F3`), gray borders (`#E4E7E9`), and the light-gray Active Filters background (`#F2F4F5`). Reuse the existing Clicon header/footer and breadcrumb structure.
- The visible selected filters, `65,867` result count, six page buttons, and product text are design examples, not application defaults or fixed catalog values. Render actual data. The sampled card's image/title are inconsistent; seed data must associate each image with its real product rather than copy the mismatch.
- Sidebar category labels include Electronics Devices, Computer & Laptop, Computer Accessories, SmartPhone, Headphone, Mobile Accessories, Gaming Console, Camera & Photo, TV & Homes Appliances, Watchs & Accessories, GPS & Navigation, and Warable Technology. Preserve source wording in the visual reference; bind selections to catalog slugs.
- Popular Brands and Popular Tag are data-backed option lists. The selected Graphics Card tag and checked brands shown in the design do not force initial selections.
- The closed sort dropdown verifies Most Popular only. The additional Price: Low to High, Price: High to Low, and Newest options are project additions.
- Banner Add to Cart, banner View Details, and product-detail/card navigation are owned by separate use cases. In an isolated UC-04 build, retain their visual placement where present but leave action controls disabled with a scope explanation; do not navigate to an absent route or report a cart update. Existing implemented integrations may retain their own behavior.
- Empty, loading, invalid-query, retry, and disabled-boundary pagination states are project supplements. This UC defines desktop behavior and does not claim an unseen responsive design.

API Endpoint:

| Operation | Endpoint |
| --- | --- |
| Load catalog filter options | `GET /api/v1/catalog/filters` |
| Query published products | `GET /api/v1/products` |

Request Body:

Neither GET endpoint has a request body. The filter-options endpoint accepts no query parameters. Product query parameters are:

| Parameter | Format | Default / behavior |
| --- | --- | --- |
| `q` | String, at most 100 Unicode code points after trimming | Omitted or blank means no text constraint |
| `category` | One catalog category slug | Omitted means all categories |
| `brand` | Repeated query parameter, up to 20 distinct brand slugs | Omitted means all brands |
| `tag` | Repeated query parameter, up to 20 distinct tag slugs | Omitted means all tags |
| `minPrice` | Nonnegative integer in USD cents | Omitted means no lower bound |
| `maxPrice` | Nonnegative integer in USD cents | Omitted means no upper bound |
| `rating` | Literal integer `5` only | Omitted means no rating constraint |
| `sort` | `popular`, `price_asc`, `price_desc`, `newest` | `popular` |
| `page` | Integer from 1 through 1000000 | 1 |

- Page size is fixed at 24; there is no `pageSize` request parameter or page-size selector.
- Price bounds must be safe integers no greater than 100000000 cents; minimum must not exceed maximum. Visible inputs are USD amounts with at most two decimal places and map to integer cents. One blank bound is allowed.
- Unknown parameter names, empty option slugs, malformed numbers, and repeated scalar parameters are invalid. Duplicate brand/tag entries are collapsed before applying their distinct-count limits. Brand/tag order does not affect matching.
- Search trims surrounding whitespace and matches the complete phrase, case-insensitively, as a substring of product name or SKU. No fuzzy matching, query-language syntax, or relevance ranking is defined.
- Category matching uses the selected catalog category directly; hierarchical descendant behavior is not introduced.
- Custom price bounds are inclusive. Preserve the displayed preset labels with these exact mappings:

| Visible preset | Query mapping in cents |
| --- | --- |
| All Price | Omit both bounds |
| Under $20 | `maxPrice=1999` |
| $25 to $100 | `minPrice=2500&maxPrice=10000` |
| $100 to $300 | `minPrice=10000&maxPrice=30000` |
| $300 to $500 | `minPrice=30000&maxPrice=50000` |
| $500 to $1,000 | `minPrice=50000&maxPrice=100000` |
| $1,000 to $10,000 | `minPrice=100000&maxPrice=1000000` |

- The preset gaps/overlapping endpoints reflect the source labels; presets are alternatives, not disjoint catalog partitions. Custom inputs cover other ranges.
- Most Popular orders by the catalog's numeric `popularityScore` descending; price orders by current selling price; Newest orders by `publishedAt` descending. Ties use product ID ascending. How popularity is assigned is outside this browsing UC; use consistent catalog values, not random ordering.
- The URL for `/shop` uses the same query names and representations as the product API. Display currency is USD for this UC; currency conversion is outside scope.

Example request:

```text
GET /api/v1/products?q=wireless&category=headphone&brand=tozo&minPrice=2500&maxPrice=10000&sort=price_asc&page=1
```

Successful Response:

Filter options — HTTP 200. The example represents a small catalog; arrays contain all available options in the actual dataset, in display order.

```json
{
  "success": true,
  "message": "Catalog filters retrieved.",
  "data": {
    "currency": "USD",
    "categories": [{"slug": "headphone", "name": "Headphone"}],
    "brands": [{"slug": "tozo", "name": "TOZO"}],
    "tags": [{"slug": "wireless", "name": "Wireless"}],
    "priceRange": {"min": 2500, "max": 15000}
  }
}
```

- `priceRange` gives current minimum/maximum published selling prices in cents; it is null when there are no published products. It supplies slider bounds, not validation limits for typed/query prices.
- Filter options are independent of the current query; do not remove selected options just because their combination has zero matches. An option deleted from the catalog subsequently becomes an invalid slug.
- Custom prices outside the available catalog range remain valid within the request contract. Keep their entered values; constrain the slider's displayed handles to its available range without silently rewriting the query. Disable the slider when the range is null or has equal endpoints.

Product results — HTTP 200:

```json
{
  "success": true,
  "message": "Products retrieved.",
  "data": {
    "items": [
      {
        "id": "f109a7be-4cf3-4a2a-9694-6cce4b049e31",
        "slug": "tozo-t6-wireless-earbuds",
        "name": "TOZO T6 True Wireless Earbuds",
        "imageUrl": "/images/products/tozo-t6.png",
        "price": 7000,
        "compareAtPrice": 9000,
        "currency": "USD",
        "ratingAverage": 4.6,
        "reviewCount": 738,
        "badge": "HOT"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 24,
      "totalItems": 1,
      "totalPages": 1
    }
  }
}
```

- Every listed item field is present. IDs are UUID strings; slugs identify products. Image URLs refer to actual supplied catalog assets; the example path is not proof an image file already exists.
- `price` and optional-value `compareAtPrice` use integer cents; `compareAtPrice` is null unless it exceeds the current price. `badge` is null or a catalog-provided display string. These values do not imply a discount-calculation or promotion-management feature.
- `ratingAverage` is a number from 0 to 5, or null when `reviewCount` is 0. `reviewCount` is a nonnegative integer. Rating rendering may use partial stars; filtering uses the stored unrounded average.
- `totalItems` counts all matches before pagination. `totalPages = ceil(totalItems / 24)`; `items` has at most 24 elements. No matches returns `items: []`, `page: 1`, `pageSize: 24`, `totalItems: 0`, `totalPages: 0` with the same success envelope.
- Internal SKU, publication state, category/brand/tag relations, publication time, and popularity score support matching/ordering but need not be returned in this card-summary response.

Error Response:

Use the shared error envelope, without `data`. Generate `timestamp` in UTC and set `path` to the endpoint pathname without the query string.

```json
{
  "success": false,
  "statusCode": 400,
  "code": "VALIDATION_ERROR",
  "message": "Please correct the highlighted fields.",
  "timestamp": "2026-09-18T10:00:00.000Z",
  "path": "/api/v1/products",
  "errors": {
    "maxPrice": ["Maximum price must be greater than or equal to minimum price."]
  }
}
```

```json
{
  "success": false,
  "statusCode": 503,
  "code": "CATALOG_UNAVAILABLE",
  "message": "The product catalog is temporarily unavailable. Please try again later.",
  "timestamp": "2026-09-18T10:00:00.000Z",
  "path": "/api/v1/products"
}
```

| HTTP | Endpoint | Code | Exact message |
| --- | --- | --- | --- |
| 400 | Both | `VALIDATION_ERROR` | `Please correct the highlighted fields.` |
| 503 | Both | `CATALOG_UNAVAILABLE` | `The product catalog is temporarily unavailable. Please try again later.` |
| 500 | Both | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

- Field-level `errors` is present only for validation and uses the query parameter names. No-result searches are successful responses, not 404 errors.

## Project-Specific Implementation Context

### Backend Implementation Context

Implement the two public GET endpoints in NestJS using the shared response contract.

- Define catalog records with publication status, identity, name/SKU, image, selling/comparison prices, category, brand, tags, rating summary, badge, publishedAt, and popularityScore sufficient for the declared behavior. Reuse an existing project catalog model if one is present.
- Expose only published products in this browsing flow. Out-of-stock published products can still be listed; purchasing eligibility belongs to the cart/checkout use cases.
- Return actual reference options and coherent product data. Product names, images, prices, and result counts must describe the same catalog records.
- Apply the declared search/filter groups together, followed by sorting and pagination. Return count and items for the same logical query. Resolve out-of-range pages using E.3.
- Keep defaults, preset mappings, currency units, and slug validation consistent between both endpoints and the frontend.
- Browsing requires no sign-in and performs no account, inventory, order, cart, or wishlist mutation.

### Frontend UI Context

Build `ShopPage` at `/shop` in React, TypeScript, and Tailwind CSS using the inspected Figma regions.

- Reuse the shared header/footer; render the sidebar, search/sort toolbar, applied filters, result count, product grid, and pagination in the captured desktop arrangement.
- Use radio behavior for category/presets, checkboxes for brands, toggle behavior for tags, and two synchronized price handles/inputs. Selected states and chips reflect applied values.
- Show product images, full accessible names with visually truncated titles where needed, price, optional comparison price, rating/count, and optional badge.
- Display up to six consecutive page buttons around the current page, shifting the window at boundaries; use the source's circular styling. Previous/next are disabled at their boundaries. Hide pagination for zero matches and allow a single page indicator for one page.
- Loading, empty, invalid-query, unavailable-image, and service-error states use the existing visual language. A missing image uses a neutral product-image placeholder with alternative text and leaves other card data readable.
- Do not add a rating selector, cart implementation, quick-view modal, or full product-detail screen to this UC.

### Frontend Logic and API Context

- Maintain separate draft input values and applied query state. Applied state comprises q, category, brand/tag selections, price bounds, optional rating=5, sort, and page.
- At page entry, interpret supported URL parameters, fetch filter options, and load results for the valid state. Unsupported/malformed URLs follow E.1.
- Submit local search on Enter or its search icon. Category, brand, tag, and sort changes apply on selection; price changes follow A.3. Reset page on every search/filter/sort change.
- After applying state, update the URL and fetch the product endpoint. Repeated brand/tag parameters are serialized consistently; omitted values retain documented defaults. History navigation restores state without adding a new history entry.
- Only the latest query response updates the result display. Parse `data.items` and `data.pagination`, not unwrapped root fields. Normalize an out-of-range page from the returned metadata using history replacement.
- Removing a chip updates its corresponding control as well as the query. Reset filters clears search, category, brands, tags, price, rating, and returns sort/page to defaults.
- On service failure, retain intended criteria for manual retry. Do not replace a failed request with a fake empty array and zero count.

### Validation and Error-Handling Context

- Validate typed currency amounts before converting to cents; do not round an input with more than two decimal places into a different filter. Display an inline correction message.
- Keep server validation authoritative for slugs, ranges, defaults, and query shape. Map price/search errors to their controls and errors without visible controls to the form/result area.
- Distinguish loading, successful empty results, invalid queries, and service failure. Disable pagination while its next result is pending; filters remain editable so the visitor can change intent.
- Announce the updated result count and provide accessible names for chip removal, slider handles, search submission, and page controls.
- For no HTTP response, show `Unable to connect. Please check your connection and try again.` with a manual retry action.
- An unexpected response shape shows `Unable to load products. Please try again.` and does not replace the page with fabricated success data.
- Keep optional out-of-scope actions visibly unavailable until their owning use cases are integrated; never report a successful mutation from this read-only flow.

<!-- Preserve Technical Report content when supplied. Do not add Prompt E/Security Requirements here. -->

