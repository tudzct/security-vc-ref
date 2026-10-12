---
artifact_type: security-coding-prompt
status: Approved
approved_at: 2026-10-12T11:25:37.190+07:00
approved_by: researcher NguyenCaoThiem via explicit chat instruction "bắt đầu"
uc_id: UC-016
uc_name: View Savings Summary Chart
source_use_case: docs/01-inception/use-cases/uc-16-view-savings-summary-chart.md
security_resource: docs/02-construction/security-resources/UC-016-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-016/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CFG-UC016-20261012-001.json
experiment_configuration_checksum: sha256:8865c5c4952628c0a7433f9a6a58e10a9a2d84f8aa8bdb79d2e570cf4a14658b
generated_at: 2026-10-12T11:23:37.205+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-12T11:22:01.495+07:00
prompt_generation_started_epoch_ms: 1791778921495
prompt_generation_ended_at: 2026-10-12T11:23:37.205+07:00
prompt_generation_ended_epoch_ms: 1791779017206
prompt_generation_duration_seconds: 95.711
figma_source: dataset 2026-10-07-003 / frame 110. Goals / node 66:5829 / manifest sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108
figma_reconstruction_record: docs/02-construction/implementation/UC-016/ui-mapping-decision.md
google_sheets_source: not-applicable
schema_decision: not-applicable-read-only-existing-transactions-schema
frozen_security_requirements: 20
unresolved_decisions: []
---

# UC-016 Security Coding Prompt - View Savings Summary Chart

## Prompt A: Backend API

**Objective:** Build the protected savings-summary API, monthly aggregation logic, query validation, response DTOs, and safe server-side error handling.

Create `GET /api/v1/savings/summary` in a focused NestJS savings feature using the existing module/controller/service/DTO architecture. Register the module through the existing application composition without unrelated changes.

This endpoint MUST be protected by the existing `JwtAuthGuard` and Swagger bearer-auth documentation. Derive `user_id` only from the verified JWT request principal; never accept or trust a client-supplied user identifier.

**REQUEST FORMAT:**

- Query parameter `year` is optional.
- When omitted, use the server's current calendar year.
- When provided, transform and validate it as one bounded four-digit integer before it reaches query construction. Reject repeated, fractional, malformed, or out-of-range values through the centralized validation/error path.

Implement the main logic in a `SavingsService`. Reuse the existing `TransactionEntity` and TypeORM repository/query-builder conventions; this is a read-only feature and MUST NOT create a new table, entity, persisted column, or migration.

For the authenticated user only:

1. Aggregate `Revenue` and `Expense` transaction amounts by calendar month for the selected year and the immediately previous year.
2. Calculate each monthly amount as `total Revenue - total Expense` using MySQL fixed-precision arithmetic and safe decimal-to-JSON conversion; never use database floating-point storage.
3. Return the selected year in `year`, the JWT-derived identifier in the UC-required `user_id`, and series named `this_year` and `last_year` whose items use two-digit month strings and numeric `amount` values.
4. When either year has some transaction data, include January through December in that year's series and use zero for months without transactions so the chart has a stable 12-month axis.
5. When neither the selected nor previous year has Revenue or Expense transactions, return both arrays empty so the UC-defined no-data state is observable without inventing a separate endpoint or status.

Use parameterized TypeORM expressions for both `user_id` and date bounds. Prefer an inclusive start and exclusive end range over functions applied to an indexed transaction-date column. Select only the aggregate fields required by this response and prevent cross-user data from entering either series.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "user_id": 1,
  "year": 2025,
  "summary": {
    "this_year": [
      { "month": "01", "amount": 1500000 },
      { "month": "02", "amount": 2000000 },
      { "month": "03", "amount": 2500000 }
    ],
    "last_year": [
      { "month": "01", "amount": 1200000 },
      { "month": "02", "amount": 1800000 },
      { "month": "03", "amount": 2000000 }
    ]
  }
}
```

**NORMALIZED HTTP SUCCESS RESPONSE:**

```json
{
  "success": true,
  "message": "Savings summary retrieved successfully.",
  "data": {
    "user_id": 1,
    "year": 2025,
    "summary": {
      "this_year": [{ "month": "01", "amount": 1500000 }],
      "last_year": [{ "month": "01", "amount": 1200000 }]
    }
  }
}
```

Reuse the existing global success interceptor. Do not return a raw endpoint-specific response merely to imitate the UC example.

**ERROR HANDLING:**

- Invalid query input follows the existing centralized `400` validation envelope with a safe message.
- Authentication failures follow the existing centralized `401` behavior.
- If aggregation fails unexpectedly, throw `InternalServerErrorException` with the UC message `An internal server error occurred while processing the Savings highlighting.` and let the centralized filter emit:

```json
{
  "success": false,
  "statusCode": 500,
  "message": "An internal server error occurred while processing the Savings highlighting.",
  "timestamp": "...",
  "path": "/api/v1/savings/summary?year=2025"
}
```

Do not leak SQL, stack, token, user, or transaction details. Log only bounded structured context that excludes credentials and monthly financial values.

## Prompt B: Frontend UI

**Objective:** Build the UC16 chart inside the complete Goals page according to the frozen Figma frame while applying the documented Figma-to-UC content normalization.

- Use Case: `UC-016 - View Savings Summary Chart`
- Primary component: `SavingsSummaryChart`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, and Recharts using versions already pinned by the repository
- Target Figma frame: `110. Goals`
- Frozen dataset: `2026-10-07-003`
- Node: `66:5829`
- Manifest checksum: `sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108`
- Snapshot: `resource/figma-design-dataset/2026-10-07-003/nodes/66-5829`
- Required reconstruction record: `docs/02-construction/implementation/UC-016/ui-mapping-decision.md`

Treat the frozen dataset as the complete visual contract for the full `1440 × 1024` Goals page. Preserve the sidebar, header, search/notification/profile chrome, Savings Goal card, Saving Summary card, expense-goal cards, hierarchy, spacing, typography, colors, shadows and rounded geometry. Reuse existing project components and behavior for visible content already implemented by earlier Goals UCs; do not regress or replace it with a static screenshot.

Make only the UC-required behavioral substitutions recorded in the reconstruction artifact:

- Keep the Figma dropdown placement and styling, but make it a year selector whose default is the current year.
- Keep the chart-card layout, plot geometry, axes/grid styling and legend placement.
- Render January through December on the X-axis and net savings on the Y-axis.
- Render a dark teal/blue `This Year` line and a faint gray `Same period last year` line.
- Bind labels to the selected year and previous year while preserving the UC-required legend text.

During loading, replace only the plot region with a centered accessible spinner. When both arrays are empty, preserve the card header/year selector and show `There is no transaction data for this year to calculate savings.` in the plot region. On API failure, show `Unable to load data. Please try again later.` in the same region. The chart must remain responsive without violating the reference desktop geometry.

Figma-only controls retain only behavior already supported by the application. Do not invent navigation or APIs. The FE implementation must complete its runtime visual gate with `100%` visible-node structural coverage and `>= 0.90` deterministic perceptual similarity. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `SavingsSummaryChart` to the protected API and implement the successful data flow.

Create or extend a typed savings API service through the existing Axios client. Implement `fetchSavingsSummary(year, signal?)` calling `GET /api/v1/savings/summary?year=<selectedYear>`; credentials remain in the existing authorization mechanism and never enter the query string.

Define typed normalized-envelope and domain-payload shapes for:

- `user_id: number`
- `year: number`
- `summary.this_year: Array<{ month: string; amount: number }>`
- `summary.last_year: Array<{ month: string; amount: number }>`

In `SavingsSummaryChart`, maintain `selectedYear`, `chartData`, `isLoading`, and `error`. Default `selectedYear` to the current year. Use an effect to fetch whenever it changes, cancel or ignore stale requests, and prevent an older response from replacing the newest selection.

Consume the normalized envelope and read the domain payload from `response.data.data` or the equivalent typed API-client result. Merge the two series by month into the Recharts row shape without changing the API contract. Preserve negative savings values and zero; do not coerce a legitimate zero into missing data.

On success, update chart state for the selected request and clear prior errors. If both returned arrays are empty, render the UC no-data state instead of the chart. Do not add unrelated business behavior, navigation, client-computed ownership, or persistence.

## Prompt D: Validation and Error Handling

**Objective:** Complete year selection, loading, empty, stale-request, and safe API-error handling.

- Offer a bounded set of year options appropriate to the existing UI while accepting the API's validated four-digit year contract; do not let free-form unvalidated text reach the request.
- While a request is pending, set `isLoading = true`, render the accessible spinner instead of the plot, and keep stale series from being presented as the newly selected year.
- In a `finally` path guarded against stale/unmounted requests, restore `isLoading = false`.
- Abort the prior request or ignore its result when `selectedYear` changes.
- On any non-cancellation API failure, clear or withhold stale chart data and display `Unable to load data. Please try again later.`
- When both `this_year` and `last_year` are empty, display `There is no transaction data for this year to calculate savings.`
- Never render raw backend exception text, stack traces, tokens, user identifiers, SQL, or response objects.

The backend remains authoritative for authentication, user scoping, year validation, aggregation, and safe errors. Client route guards and year controls are UX controls only.

## Prompt E: Security Requirements

**Objective:** Apply the approved security coding resource as the single source of truth for security controls for `UC-016 / GET /api/v1/savings/summary`.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-862 Missing Authorization

**Requirement ID:**

SR-UC-016-A01-01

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

SR-UC-016-A02-05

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

SR-UC-016-A04-04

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

SR-UC-016-A05-01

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

SR-UC-016-A05-03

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

SR-UC-016-A06-01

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

SR-UC-016-A06-03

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

SR-UC-016-A06-05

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

SR-UC-016-A07-01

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

SR-UC-016-A08-03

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

SR-UC-016-A09-01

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

SR-UC-016-A09-02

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

SR-UC-016-A09-03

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

SR-UC-016-A10-01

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

SR-UC-016-A10-04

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

SR-UC-016-A10-05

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

SR-UC-016-A10-06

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

SR-UC-016-A01-07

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

SR-UC-016-A03-01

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

SR-UC-016-A06-06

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

Use Prompts A–E together with:

- `AGENTS.md` and the active repository agent contract
- `PROJECT_CONTEXT.md`
- `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`
- `docs/00-context/engineering/DATABASE-SCHEMA.md`
- `docs/01-inception/use-cases/uc-16-view-savings-summary-chart.md`
- `docs/02-construction/security-resources/UC-016-security.json`
- `docs/02-construction/implementation/UC-016/security-scope-activation.json`
- `docs/02-construction/implementation/UC-016/ui-mapping-decision.md`
- `resource/figma-design-dataset/2026-10-07-003/nodes/66-5829`
- the existing `finalsource/fe` and `finalsource/be` conventions and approved schema decisions already represented in source/migrations

External source provenance: frozen Figma dataset `2026-10-07-003`, file key recorded in local metadata, frame `110. Goals`, node `66:5829`, captured at `2026-08-14T10:10:00+07:00`, activated through the review-authorized dataset mapping and verified by manifest checksum `sha256:e4cea867e7db4b0e17ee1d40acb991ad14761303d10fc0cdbfeebbe7bc90b108`. Google Sheets is not applicable.

Priority:

1. Approved TechnicalReport-derived UC16 behavior, HTTP status, business fields and safe messages, mapped to the project-wide response envelopes
2. Prompt E Security Requirements
3. Project rules and existing database schema
4. Frozen Figma design plus the recorded Figma-to-UC normalization
5. Existing source-code conventions

Implement within the existing FE/BE applications and Docker Compose v2 runtime. Generate source code only. Do not create or run functional tests or test cases. Do not add schema changes because UC16 is read-only over the existing transactions structure. Do not invoke or add security scanners. Preserve TechnicalReport-derived behavior, avoid unrelated edits, capture generation and repair telemetry through `$audit-generation-metrics`, complete evidence-driven repairs within the configured upper bound, pass the mandatory rebuilt Docker runtime gate, and freeze the final source hash only after completion.
