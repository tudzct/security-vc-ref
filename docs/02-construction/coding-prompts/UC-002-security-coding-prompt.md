---
artifact_type: security-coding-prompt
status: Approved
approved_by: NguyenCaoThiem
approved_at: 2026-10-05T23:05:27+07:00
uc_id: UC-002
uc_name: Register
source_use_case: docs/01-inception/use-cases/uc-02-user-registration.md
security_resource: docs/02-construction/security-resources/UC-002-security.json
security_point_selection_mode: ai_suggested_researcher_confirmed
security_scope_activation: docs/02-construction/implementation/UC-002/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/CFG-UC002-20261005-001.json
experiment_configuration_checksum: sha256:a8ba460aad5cbe97e99296bbe7217e6c35e5464f5e32c12c5e767039dd201e8d
generated_at: 2026-10-05T23:01:23.205+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-10-05T23:00:20.796+07:00
prompt_generation_started_epoch_ms: 1791216020796
prompt_generation_ended_at: 2026-10-05T23:01:23.205+07:00
prompt_generation_ended_epoch_ms: 1791216083205
prompt_generation_duration_seconds: 62.409
figma_source: "dataset 2026-08-14-002 / file 7lyW3RmfX2jUM2VI6XdHK9 / frame 102. Signup / node 137:8071 / manifest sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3"
google_sheets_source: not-applicable
---

# UC-002 Security Coding Prompt - Register

## Prompt A: Backend API

**Objective:** Build the public registration endpoint, validation, business logic, persistence and safe server-side error handling.

Extend the existing NestJS authentication module with `POST /api/auth/register` in `AuthController` and `AuthService`. The endpoint is public and MUST NOT require an authentication guard. Return `201 Created` on success and set `Cache-Control: no-store` because the response contains a JWT.

**REQUEST FORMAT (public contract):**

```json
{
  "fullName": "Nguyen Van A",
  "email": "example@email.com",
  "password": "123456",
  "confirm Password": "123456"
}
```

Preserve the exact external key `"confirm Password"` from the immutable UC. Map it once at the DTO/service boundary to an internal `confirmPassword` value if needed; do not silently replace the public key with `confirmPassword` or accept undocumented aliases. Use class-validator metadata for all four public fields. Enforce non-empty strings, valid email format, existing schema limits for full name/email, and the existing password input limit. The global allowlist/forbid-unknown ValidationPipe remains authoritative.

Implement the main logic in `AuthService.register`:

1. Compare password and confirmation on the server. On mismatch, throw `400 Bad Request` with the exact safe message `Passwords do not match.`.
2. Apply the existing email canonicalization convention before lookup and persistence.
3. Check email uniqueness. Treat the database unique constraint as authoritative so concurrent requests cannot create duplicates. Map both the pre-check and a unique-constraint race to `409 Conflict` with `This email is already registered.`; do not expose database details.
4. Read the bcrypt cost from validated external configuration, hash the password with bcrypt's library-managed salt, and persist only `fullName`, canonical email and `passwordHash`. Never persist or log either plaintext password field.
5. Generate a JWT using the existing configured issuer, audience, expiry and external secret, with the new user ID as `sub`.
6. Return only the selected user fields and the token required by the UC.

Reuse the existing `User` entity and unique email index. No new table, column or destructive migration is required. If implementation evidence shows that this assumption is false, stop at the schema gate instead of editing entities or migrations.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "user": {
    "id": 1,
    "fullName": "Nguyen Van A",
    "email": "example@email.com"
  },
  "token": "JWT_TOKEN"
}
```

The UC's `"message": "Registration successful"` becomes the normalized envelope message rather than a duplicated field inside `data`.

**NORMALIZED HTTP SUCCESS RESPONSE — 201 Created:**

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "example@email.com"
    },
    "token": "JWT_TOKEN"
  }
}
```

Use the existing response interceptor and centralized exception filter. Do not create endpoint-specific raw response bypasses.

**ERROR CONTRACTS:**

- Duplicate email: `409 Conflict`, message `This email is already registered.`.
- Password mismatch: `400 Bad Request`, message `Passwords do not match.`.
- Empty/malformed/unknown fields: `400 Bad Request` with safe field-validation messages.
- Unexpected failures: centrally normalized `500` response with `Internal server error` and no internal details.

Every failure must use `{ "success": false, "statusCode": ..., "message": ..., "timestamp": "...", "path": "..." }`. These status decisions were confirmed by the researcher on 2026-10-05. Implement all applicable Prompt E requirements without inventing additional registration behavior.

## Prompt B: Frontend UI

**Objective:** Build the registration UI for exactly UC-002 and match the frozen Figma design.

- Use Case: `UC-002 - Register`
- Page/component: `RegistrationPage` and `SignUpForm`
- Technologies: React 18, TypeScript, Tailwind CSS 3 and React Router 7
- Route: `/register`
- Frozen frame: `102. Signup`, node `137:8071`, natural viewport `1440 × 1024`
- Frozen snapshot: `resource/figma-design-dataset/2026-08-14-002/nodes/137-8071`
- Manifest checksum: `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`
- UI reconstruction record: `docs/02-construction/implementation/UC-002/ui-mapping-decision.md`

Reconstruct every visible group: background, FINEbank.IO wordmark, Create an account heading, Name, Email Address and Password controls, password-eye affordance, terms sentence/link styling, Sign up button, divider, Continue with Google button and the existing-account login link. UC-backed controls are functional. The terms destination and Google signup remain visual-only because the UC defines no corresponding navigation, OAuth flow or API.

The frame lacks the UC-required Confirm Password control. Add the smallest visual inference directly below Password by reusing the Password control's width, height, typography, border, spacing and eye treatment. Shift later groups downward while preserving their internal rhythm and centered column; move the whole form upward only as needed to avoid clipping. Add token-consistent inline error text immediately below affected fields without overlaying later content.

The `Sign in here` link navigates to `/login`. The sign-up button invokes the UC submission flow. Loading, disabled and error states must preserve the reference geometry. Achieve 100% visible-group structural coverage and deterministic perceptual similarity `>= 0.90` at `1440 × 1024` during the later Docker runtime visual gate. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `SignUpForm` to the typed registration API and implement the successful flow.

Use controlled state for `fullName`, `email`, `password`, `confirmPassword` and `isLoading`. Add a typed `register` function to the existing authentication API service and call `POST /auth/register` through the existing Axios client.

**REQUEST PAYLOAD:**

```ts
{
  fullName,
  email,
  password,
  "confirm Password": confirmPassword,
}
```

Consume the normalized success envelope and read `user` plus `token` from `response.data.data`. On success, in this order:

1. Save the token persistently using the existing AuthContext/session completion mechanism and update the global authenticated user.
2. Navigate to the fixed internal route `/`.

Do not accept a redirect destination from form, query-string, storage or API data. Preserve the UC response field name `token` at the API boundary even if the existing login path internally names its JWT `accessToken`. Render untrusted user/error text through ordinary React text interpolation only.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading state and safe API error handling while keeping backend validation authoritative.

Before submission:

- Require all four fields.
- Validate email format.
- Require password and confirmation to match; show `Passwords do not match.` directly below Confirm Password.
- Do not call the API while client validation fails.

During submission, set `isLoading`, disable Sign up and all duplicate submission paths, and render a spinner within the existing button geometry. Always clear loading in a safe completion path.

Map normalized API errors without exposing raw Axios, database or server details:

- `409` / `This email is already registered.`: show the message below Email Address and remain on Registration.
- `400` / `Passwords do not match.`: show below Confirm Password and remain on Registration.
- Other safe field-validation `400` responses: place messages beneath the corresponding input when mapping is unambiguous; otherwise use a token-consistent form-level message.
- Network/unexpected error: show a generic retry message and remain on Registration.

Never render server-provided HTML. Clear a field's stale error when that field changes, preserve other values for correction, and do not add password-strength, consent, verification-email or social-signup behavior absent from the immutable UC.

## Prompt E: Security Requirements



The following requirements are an exact projection of catalog OWASP-2025-CWE-MITRE-4.20 version 2026-09-26 (MITRE CWE text reproduced verbatim). Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. If the scoped behavior does not exist in this use case, do not invent it.



### Security Requirement: CWE-601 URL Redirection to Untrusted Site ('Open Redirect')

**Requirement ID:**

SR-UC-002-A01-06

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

### Security Requirement: CWE-260 Password in Configuration File

**Requirement ID:**

SR-UC-002-A02-04

**SEC ID:**

SEC-A02-04

**OWASP category:**

A02:2025 Security Misconfiguration

**CWE:**

CWE-260 Password in Configuration File (https://cwe.mitre.org/data/definitions/260.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product stores a password in a configuration file that might be accessible to actors who do not know the password.

**Static-review scope (study):**

Inspect password storage locations, configuration permissions, and value protection.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

Avoid storing passwords in easily accessible locations.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

Avoid storing passwords in easily accessible locations.

Consider storing cryptographic hashes of passwords as an alternative to storing in plaintext.

### Security Requirement: CWE-547 Use of Hard-coded, Security-relevant Constants

**Requirement ID:**

SR-UC-002-A02-05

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

SR-UC-002-A04-04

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

### Security Requirement: CWE-759 Use of a One-Way Hash without a Salt

**Requirement ID:**

SR-UC-002-A04-05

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

SR-UC-002-A04-06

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

SR-UC-002-A05-01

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

SR-UC-002-A05-03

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

SR-UC-002-A06-01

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

SR-UC-002-A06-03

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

SR-UC-002-A06-05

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

SR-UC-002-A06-06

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

SR-UC-002-A07-01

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

### Security Requirement: CWE-259 Use of Hard-coded Password

**Requirement ID:**

SR-UC-002-A07-05

**SEC ID:**

SEC-A07-05

**OWASP category:**

A07:2025 Authentication Failures

**CWE:**

CWE-259 Use of Hard-coded Password (https://cwe.mitre.org/data/definitions/259.html)

**Security point:**

1

**Weakness to prevent (MITRE description):**

The product contains a hard-coded password, which it uses for its own inbound authentication or for outbound communication to external components.

**Static-review scope (study):**

Inspect authentication paths for hard-coded passwords and replacement secret-loading mechanisms.

**Preferred mitigation (MITRE Potential Mitigations #1 (Architecture and Design).):**

For outbound authentication: store passwords outside of the code in a strongly-protected, encrypted configuration file or database that is protected from access by all outsiders, including other local users on the same system. Properly protect the key (CWE-320). If you cannot use encryption to protect the file, then make sure that the permissions are as restrictive as possible.

**MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path):**

- Phase(s): Architecture and Design

For outbound authentication: store passwords outside of the code in a strongly-protected, encrypted configuration file or database that is protected from access by all outsiders, including other local users on the same system. Properly protect the key (CWE-320). If you cannot use encryption to protect the file, then make sure that the permissions are as restrictive as possible.

For inbound authentication: Rather than hard-code a default username and password for first time logins, utilize a "first login" mode that requires the user to enter a unique strong password.

Perform access control checks and limit which entities can access the feature that requires the hard-coded password. For example, a feature might only be enabled through the system console instead of through a network connection.

For inbound authentication: apply strong one-way hashes to your passwords and store those hashes in a configuration file or database with appropriate access control. That way, theft of the file/database still requires the attacker to try to crack the password. When receiving an incoming password during authentication, take the hash of the password and compare it to the hash that you have saved. Use randomly assigned salts for each separate hash that you generate.
This increases the amount of computation that an attacker needs to conduct a brute-force attack, possibly limiting the effectiveness of the rainbow table method.

For front-end to back-end connections: Three solutions are possible, although none are complete. The first suggestion involves the use of generated passwords which are changed automatically and must be entered at given time intervals by a system administrator. These passwords will be held in memory and only be valid for the time intervals. Next, the passwords used should be limited at the back end to only performing actions valid for the front end, as opposed to having full access.
Finally, the messages sent should be tagged and checksummed with time sensitive values so as to prevent replay style attacks.

### Security Requirement: CWE-502 Deserialization of Untrusted Data

**Requirement ID:**

SR-UC-002-A08-03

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

### Security Requirement: CWE-915 Improperly Controlled Modification of Dynamically-Determined Object Attributes

**Requirement ID:**

SR-UC-002-A08-05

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

SR-UC-002-A09-02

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

SR-UC-002-A09-03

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

SR-UC-002-A10-01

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

### Security Requirement: CWE-215 Insertion of Sensitive Information Into Debugging Code

**Requirement ID:**

SR-UC-002-A10-05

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

SR-UC-002-A10-06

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

### Security Requirement: CWE-1329 Reliance on Component That is Not Updateable

**Requirement ID:**

SR-UC-002-A03-01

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

### Security Requirement: CWE-93 Improper Neutralization of CRLF Sequences ('CRLF Injection')

**Requirement ID:**

SR-UC-002-A05-04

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

### Security Requirement: CWE-117 Improper Output Neutralization for Logs

**Requirement ID:**

SR-UC-002-A09-01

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

### Security Requirement: CWE-460 Improper Cleanup on Thrown Exception

**Requirement ID:**

SR-UC-002-A10-04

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

Copyright � 2006�2026, The MITRE Corporation. CWE, CWSS, CWRAF, and the CWE logo are trademarks of The MITRE Corporation. https://cwe.mitre.org/about/termsofuse.html

## Prompt F: Implementation Context

Use Prompts A-E together with:

- `AGENTS.md` and `PROJECT_CONTEXT.md`
- `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`
- `docs/00-context/engineering/DATABASE-SCHEMA.md`
- `docs/01-inception/use-cases/uc-02-user-registration.md`
- `docs/02-construction/security-resources/UC-002-security.json`
- `docs/02-construction/implementation/UC-002/ui-mapping-decision.md`
- `resource/figma-design-dataset/2026-08-14-002/nodes/137-8071`
- existing source conventions under `finalsource/fe` and `finalsource/be`

External source provenance: Figma mapping authority `docs/00-context/FIGMA-LINK-REVIEW.md`; file `7lyW3RmfX2jUM2VI6XdHK9`; frame `102. Signup`; node `137:8071`; dataset `2026-08-14-002`; node captured `2026-08-14T09:40:00+07:00`; canonical manifest checksum `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`. Google Sheets is not applicable.

Priority:

1. The immutable UC behavior plus researcher-confirmed HTTP statuses, preserving business fields/messages through the approved global response envelopes
2. Prompt E Security Requirements
3. Project rules and the existing approved user schema
4. Frozen Figma design plus the recorded Confirm Password/error-state visual inference
5. Existing source conventions

Generate source code only under `finalsource/` after the run/model activation gate. Do not create or run functional tests or test cases. Preserve unrelated source. Reuse the existing response interceptor, error filter, validation pipeline, Auth module, User entity, typed Axios client and AuthContext where compatible. Do not add dependencies when existing platform capabilities suffice. Capture source-generation/audit/repair telemetry through `$audit-generation-metrics`, finish evidence-driven repairs, pass the Docker Compose runtime gate, assess every frozen SR and freeze the final source hash before finalizing the run.
