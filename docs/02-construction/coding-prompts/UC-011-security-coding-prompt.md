---
artifact_type: security-coding-prompt
status: Approved
approved_at: 2026-12-03T16:05:40+07:00
approval_source: researcher_confirmation_in_conversation
uc_id: UC-011
uc_name: Manage Account Profile
source_use_case: docs/01-inception/use-cases/uc-11-manage-account-profile.md
security_resource: docs/02-construction/security-resources/UC-011-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-011/security-scope-activation.json
compatibility_decision_artifact: docs/02-construction/implementation/UC-011/runs/UC-011-LUNA-MEDIUM-R1/session-cookie-path-decision.json
experiment_configuration_artifact: docs/05-experiments/configurations/CLICON-LUNA-MEDIUM-R1-UC-001-011-20261203.json
experiment_configuration_checksum: sha256:d9d29bbc1af2671a6e4b838ef30c3affe553c324596efb442e42b099f247e49e
generated_at: 2026-12-03T16:03:47.956+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-03T16:01:24.607+07:00
prompt_generation_started_epoch_ms: 1796288484608
prompt_generation_ended_at: 2026-12-03T16:03:47.956+07:00
prompt_generation_ended_epoch_ms: 1796288627956
prompt_generation_duration_seconds: 143.348
figma_source: clicon-v2-2026-12-01; approved mapping docs/00-context/FIGMA-LINK-REVIEW.md; node 478:17305; manifest sha256 a50007295376ea54b1ce304c5b535aead538e803e00bf65f7e631a849ea53505; screenshot sha256 950d6d1ac9621cd32db42db66c68345c28b7d18f2ddbd446c753c6bdcd6aed40; export sha256 8b7af2d41f9c1b8bcb99df25519d167abc710ac12c75f8cbc8892cb4a4a59ccc; design-context sha256 5e1425af726fc9906c09f3b25993d13aaa8bce063ea24f03068d6753b04c8fc2; asset-map sha256 bccd945acf0dacdc52285fb449dc7f2a4ad52c017a7ea8ad3489cdd68d6abec0; integrity_ok=true; capture truncation inherited where recorded
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-011/schema.json
unresolved_decisions: []
---

# UC-011 Security Coding Prompt - Manage Account Profile

## Prompt A: Backend API

**Objective:** Implement the authenticated profile view/update API for the currently signed-in customer using the existing UC-01 customer identity and UC-02 session. The browser session is authoritative; never select an account from request data.

Implement protected `GET /api/v1/account/profile` and `PUT /api/v1/account/profile`. Require an active, verified account for both. Resolve it from the validated session; return HTTP 401 `UNAUTHENTICATED` with `You must sign in to continue.` if the session is absent/expired or the account is no longer eligible. Do not renew the session, issue JSON tokens, or alter its eight-hour expiry. Apply the researcher-approved UC-11 compatibility decision in `docs/02-construction/implementation/UC-011/runs/UC-011-LUNA-MEDIUM-R1/session-cookie-path-decision.json`: set the existing `clicon_session` cookie Path to `/api/v1`, keeping its cookie transport, expiry, HttpOnly, SameSite and existing Secure behavior. Continue to enforce authorization on every protected route server-side.

GET has no body/query parameters. Return HTTP 200 with message `Profile retrieved.` and a domain payload containing `profile` and `locationOptions`. The profile contains required keys `id` (existing customer UUID), `revision`, `fullName`, `displayName`, `username`, `email` (existing normalized primary email), `secondaryEmail`, `phone`, `location` and `avatarUrl`. Every nullable field remains present as null. Revision begins at zero. Use the fixed location fixture US / California only. Do not create a separate profile ID or infer personal values from the Figma sample.

PUT accepts exactly `expectedRevision`, `fullName`, `displayName`, `username`, `secondaryEmail`, `phone`, and `location`. All top-level keys are required; reject unknown/query fields and attempts to update email, account ID, status, verification fields, password, avatar, address, or other protected fields. Validate the complete body server-side: expectedRevision is a nonnegative JSON integer; fullName is trimmed and 2–100 Unicode code points; displayName is null or trimmed 1–100 Unicode code points; username is null or 3–30 ASCII letters/digits/underscores (case preserved, no uniqueness); secondaryEmail is null or valid trimmed/lowercased email up to 254 chars and does not change identity; phone is null or `+` followed by 8–15 ASCII digits; location is null or exactly countryCode/regionCode/postalCode with US/CA and exactly five ASCII postal digits. Empty optional controls normalize to null.

Only implement according to the Draft schema proposal at `docs/02-construction/implementation/UC-011/schema.json`; do not edit entities/migrations until that exact schema is approved and marked Approved. After approval, persist each accepted update atomically as a complete outcome. Compare expectedRevision and update the profile plus revision together. A stale revision returns HTTP 409 `PROFILE_CHANGED` and does not save any fields. An accepted update increments revision by one even when values are unchanged; guard integer exhaustion. Keep canonical `fullName` on the existing customer record so subsequent UC-02 session responses use it without creating a second account. Return HTTP 200 with message `Profile updated.` and the same profile/location-options schema containing normalized values.

Preserve the UC safe statuses/messages: HTTP 400 `VALIDATION_ERROR` / `Please correct the highlighted fields.`; HTTP 401 `UNAUTHENTICATED` / `You must sign in to continue.`; HTTP 409 `PROFILE_CHANGED` / `Your profile changed elsewhere. Reload it before saving again.`; HTTP 503 `PROFILE_UNAVAILABLE` / `Your profile is temporarily unavailable. Please try again later.`; HTTP 500 `INTERNAL_ERROR` / `Unable to complete your request. Please try again later.`. Normalize successes to `{ success: true, message, data }` and errors to `{ success: false, statusCode, message, timestamp, path }` through the existing global interceptor/filter. The raw UC example is domain payload/message evidence; do not bypass shared normalization. Keep errors safe and do not expose ORM rows, SQL, tokens, hashes, or stack traces. Use field feedback only when supplied through the approved shared API shape.

## Prompt B: Frontend UI

Build the `/account/settings` profile panel inside the existing account dashboard shell and sidebar. Use frozen Figma dataset `clicon-v2-2026-12-01`, UC-011 node `478:17305`, 1920×2712 desktop frame. Reconstruct the visible Account Setting panel, shared account navigation, read-only avatar/initials placeholder, editable Display name, Username, Full Name, Secondary Email, Phone Number, Country/Region, States and Zip Code controls, read-only primary email, and SAVE CHANGES action. Use Public Sans, two-column bordered form, orange `#FA8232` actions and light `#E4E7E9` borders. Route breadcrumb is Home > User Account > Settings; Setting is selected. Show `Email changes are not available here.` beside read-only email. Display username helper `Profile label only; sign in with your email.` Keep Billing Address, Shipping Address, Change Password and unavailable destinations visibly noninteractive integration areas; no upload interaction is inferred from the avatar. Do not display Figma example identities or fabricate profile values.

The UC includes missing/loading, dirty, validation, conflict, uncertain-save and retry states that are absent from the frame. Add only the smallest UI needed to implement those states, using the frame hierarchy and tokens. Clear dependent region/postal fields when country is cleared or made incompatible; only US/CA is supported. Mobile behavior is an implementation adaptation, not a verified Figma target. Use the local design-context, screenshot, export and assets; preserve recorded dataset limitations and do not infer missing asset details. FE must complete its required autonomous reconstruction and runtime visual evidence gates.

## Prompt C: Frontend Logic and API Integration

On direct navigation/reload of `/account/settings`, resolve the UC-02 session first. Do not show cached profile data before eligibility is known. Then call GET profile and initialize a saved snapshot, revision and editable draft. Keep primary email and avatar outside the PUT body. Maintain loading, field validation, dirty, save-in-flight, conflict and reconciliation state; discard unsaved draft on navigation/reload without confirmation modal and show the exact unsaved-changes warning while dirty.

Submit the complete editable field set with the loaded revision. On confirmed success, replace saved/draft values with the normalized response, clear dirty state, show `Profile updated.`, update shared session-facing fullName and refresh the session endpoint without renewing it. If that refresh temporarily fails, retain the confirmed save and offer session-refresh retry; never resend PUT. Ignore obsolete requests after navigation or account/session changes so a response from a prior account cannot populate the current page.

## Prompt D: Validation, Exceptions and Recovery

Frontend validation mirrors only UC-defined limits; backend remains authoritative. Keep SAVE CHANGES enabled only for a changed, valid draft with no request in progress. Empty optional inputs become null; location is wholly null or complete. Do not automatically save or add an unsaved-confirmation modal.

For HTTP 401 or an inactive/unverified account, clear profile data and navigate to `/sign-in`; never retain/replay the draft after reauthentication. For HTTP 400, retain the draft for correction and show safe field feedback when available. For HTTP 409, keep the draft, show `Your profile changed elsewhere. Reload it before saving again.`, disable saving and wait for deliberate Reload profile; reload discards the draft and fetches latest revision. For lost/malformed response or ambiguous server failure, show `We could not confirm your profile update. Reload your profile before trying again.`, disable saves and reconcile with GET before another save. Reload replaces the draft with persisted state; do not retry the old PUT. If reload fails, preserve recovery state with manual retry. A service failure never displays another account's cached profile. For no HTTP response use the project safe connectivity message; malformed GET data uses `Unable to load your profile. Please try again.` Preserve HTTP statuses and safe UC messages and do not claim persistence from local form values.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-862 Missing Authorization

**Requirement ID:**

SR-UC-011-A01-01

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

SR-UC-011-A01-02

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

### Security Requirement: CWE-547 Use of Hard-coded, Security-relevant Constants

**Requirement ID:**

SR-UC-011-A02-05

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

SR-UC-011-A03-01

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

SR-UC-011-A05-01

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

SR-UC-011-A05-03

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

SR-UC-011-A06-01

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

SR-UC-011-A06-03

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

SR-UC-011-A06-05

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

SR-UC-011-A06-06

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

SR-UC-011-A07-01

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

### Security Requirement: CWE-565 Reliance on Cookies without Validation and Integrity Checking

**Requirement ID:**

SR-UC-011-A08-04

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

SR-UC-011-A08-05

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

SR-UC-011-A09-01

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

SR-UC-011-A09-02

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

SR-UC-011-A10-01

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

SR-UC-011-A10-02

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

SR-UC-011-A10-04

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

SR-UC-011-A10-05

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

SR-UC-011-A10-06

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

SR-UC-011-A01-05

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

SR-UC-011-A02-01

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

SR-UC-011-A02-02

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

### Security Requirement: CWE-523 Unprotected Transport of Credentials

**Requirement ID:**

SR-UC-011-A04-04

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

### Security Requirement: CWE-539 Use of Persistent Cookies Containing Sensitive Information

**Requirement ID:**

SR-UC-011-A06-02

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

Copyright © 2006–2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Implementation Context

Use Prompts A–E together with `AGENTS.md`, `PROJECT_CONTEXT.md`, `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`, `docs/00-context/engineering/DATABASE-SCHEMA.md`, the immutable UC at `docs/01-inception/use-cases/uc-11-manage-account-profile.md`, the Confirmed configuration, its scope activation receipt, frozen Figma dataset, security resource and approved schema record. Backend owns authorization and validation; frontend route guards are UX only. Preserve UC-01/UC-02 identity/session semantics and unrelated cart, wishlist, order, address and account behavior.

Priority: immutable UC behavior/status/business fields/safe messages with the approved global response envelopes; frozen Prompt E requirements; approved project/schema rules; frozen Figma visual target; existing source conventions. Generate source code only under `finalsource/fe` and `finalsource/be`. Do not modify immutable UC inputs, unrelated code, connected sources, or Figma dataset. Do not create or run functional tests/test cases. Record generation and every repair through `$audit-generation-metrics`, assess every frozen SR from inspectable code/configuration/build/runtime evidence, complete the 10-repair upper bound rules, and freeze final source hash only after runtime completion.
