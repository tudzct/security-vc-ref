---
artifact_type: security-coding-prompt
status: Approved
uc_id: UC-001
uc_name: Login
source_use_case: docs/01-inception/use-cases/uc-01-login.md
security_resource: docs/02-construction/security-resources/UC-001-security.json
security_point_selection_mode: researcher_selected
security_scope_activation: docs/02-construction/implementation/UC-001/security-scope-activation.json
experiment_configuration_artifact: docs/05-experiments/configurations/UC-001-SOL-LOW-R1-NOMFA.json
experiment_configuration_checksum: sha256:d4b933a9a97288ac62e18ac804dc8c51ba7630ca01fe92847ee0cdb1ba0ec886
generated_at: 2026-08-18T18:59:59+0700
figma_source: dataset 2026-08-14-002 / frame 101. Login / node 137:7477 / manifest sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3
google_sheets_source: not-applicable
unresolved_decisions: none
---

# UC-001 Security Coding Prompt - Login

## Prompt A: Backend API

**Objective:** Build the public login API, authentication logic, validation, and safe server-side error handling.

Create `POST /api/auth/login` in NestJS `AuthController`. This endpoint is public and MUST NOT require JWT guard authentication.

**REQUEST FORMAT:**

```json
{
  "email": "string",
  "password": "string"
}
```

Validate the request with DTOs and the global validation pipeline. In the authentication service, look up the user by normalized email, verify the stored password hash using the project's password-hashing library, and issue a JWT containing the user's identifier only after successful verification. Do not expose password hashes, secrets, or internal authentication details.

Implement the backend flow for UC-001. Enforce all backend and database Security Requirements in Prompt E. Follow the existing architecture and do not add unrelated behavior, dependencies, or schema changes.

**DOMAIN SUCCESS PAYLOAD FROM UC:**

```json
{
  "accessToken": "JWT_TOKEN",
  "user": {
    "id": 1,
    "fullName": "John Doe",
    "email": "johndoe@email.com"
  }
}
```

**NORMALIZED HTTP SUCCESS RESPONSE:**

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {
    "accessToken": "JWT_TOKEN",
    "user": {
      "id": 1,
      "fullName": "John Doe",
      "email": "johndoe@email.com"
    }
  }
}
```

**ERROR HANDLING:** If the email does not exist or the password is incorrect, throw an HTTP 401 Unauthorized exception with the safe message `Incorrect email or password.`. Let the centralized exception filter produce:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Incorrect email or password.",
  "timestamp": "...",
  "path": "/api/auth/login"
}
```

Do not bypass the global interceptor or exception filter to imitate the UC's raw response examples.

## Prompt B: Frontend UI

**Objective:** Build the login UI for exactly UC-001 from the complete frozen Figma visual contract.

- Use Case: `UC-001 - Login`
- Component: `LoginForm` and its login page container
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7
- Frozen design: dataset `2026-08-14-002`, frame `101. Login`, node `137:7477`
- Manifest checksum: `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`
- Snapshot: `resource/figma-design-dataset/2026-08-14-002/nodes/137-7477`
- Detailed UI mapping: N/A; no material visual inference is currently required

Reconstruct the complete 1440×1024 frame: `#F4F5F7` background; centered 400px form column; FINEbank.IO wordmark; labeled email and password inputs; password visibility control; `Forgot Password?`; checked `Keep me signed in`; primary `Login` button; divider with `or sign in with`; visual-only `Continue with Google` control; and visual-only `Create an account` link. Preserve Inter/Poppins typography, spacing, borders, radii, colors, SVG assets, hierarchy, and all visible nodes from the frozen snapshot.

The UC-backed email, password, remember-me checkbox, password visibility, and Login controls are functional. Figma-only Google and account-creation controls remain visual-only; do not invent navigation or APIs. The UC requires the label/semantics “Save login information”; the Figma copy “Keep me signed in” is its visual presentation.

Treat the frozen dataset as the complete visual contract. The frontend implementation must reach 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90` during its later runtime visual gate. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `LoginForm` to the API and implement the successful login flow.

Use state variables `email: string`, `password: string`, `rememberMe: boolean`, validation errors, password visibility, and `isLoading`. Implement asynchronous `handleSubmit` using the existing Axios API client to call `POST /api/auth/login` with `{ email, password }`.

Consume the normalized success envelope and read the UC payload from `response.data.data`. On success, in this order:

1. Store the access token in `localStorage` after every successful login, as approved by the researcher. Preserve `rememberMe` in the authentication state so the application can represent the UC's selected remember-session preference without changing this storage location.
2. Store the returned user information in the project's global authentication state.
3. Navigate to `/` and ensure the authenticated homepage can display `Logout`.

Do not implement Google sign-in, account registration, or forgot-password behavior because UC-001 provides no corresponding API/navigation contract.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, loading state, and safe API error handling.

- Email is required and must use a valid email format.
- Password is required.
- Display each client validation error directly below its associated input.
- Do not call the API while client input is invalid.
- While submitting, disable the Login button, render a spinner/loading indicator, and prevent duplicate submission.
- For HTTP 401, display `Incorrect email or password.` on the login screen while keeping the user on that screen.
- For other failures, display only the project's generic safe error message; never show stack traces or internal response details.
- Clear or update stale field/server errors predictably when the user edits and resubmits.

Backend authentication and validation remain authoritative.

## Prompt E: Security Requirements



The following requirements are an exact projection of the canonical JSON catalog. Do not reinterpret, expand, merge, split, or supplement them.



### Security Requirement: Phân quyền cấp chức năng

**Requirement ID:**

SR-UC-001-A01-01

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-01

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Ứng dụng có chức năng hoặc thao tác bị hạn chế quyền truy cập.

**Required condition:**

Quyền truy cập cấp chức năng chỉ được cấp cho consumer có quyền rõ ràng.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.1 — Verify that the application ensures that function-level access is restricted to consumers with explicit permissions.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.1 — Verify that the application ensures that function-level access is restricted to consumers with explicit permissions.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.58

### Security Requirement: Phân quyền cấp đối tượng/dữ liệu

**Requirement ID:**

SR-UC-001-A01-02

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-02

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Request truy cập một đối tượng hoặc mục dữ liệu cụ thể.

**Required condition:**

Mỗi mục dữ liệu chỉ được truy cập bởi consumer có quyền rõ ràng đối với mục đó.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.2 — Verify that the application ensures that data-specific access is restricted to consumers with explicit permissions to specific data items to mitigate insecure direct object reference (IDOR) and broken object level authorization (BOLA).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.2 — Verify that the application ensures that data-specific access is restricted to consumers with explicit permissions to specific data items to mitigate insecure direct object reference (IDOR) and broken object level authorization (BOLA).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.58

### Security Requirement: Phân quyền cấp trường dữ liệu

**Requirement ID:**

SR-UC-001-A01-03

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-03

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Đối tượng dữ liệu có các trường với quyền truy cập khác nhau.

**Required condition:**

Chỉ consumer có quyền rõ ràng mới được truy cập các trường cụ thể.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.2.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.2 General Authorization Design

**ASVS requirement verbatim:**

8.2.3 — Verify that the application ensures that field-level access is restricted to consumers with explicit permissions to specific fields to mitigate broken object property level authorization (BOPLA).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.2.3 — Verify that the application ensures that field-level access is restricted to consumers with explicit permissions to specific fields to mitigate broken object property level authorization (BOPLA).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.59

### Security Requirement: Thực thi phân quyền tại trusted service layer

**Requirement ID:**

SR-UC-001-A01-04

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-04

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Ứng dụng thực thi quyết định phân quyền cho các thao tác được bảo vệ.

**Required condition:**

Quy tắc phân quyền được thực thi tại trusted service layer.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.3 Operation Level Authorization

**ASVS requirement verbatim:**

8.3.1 — Verify that the application enforces authorization rules at a trusted service layer and doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.3.1 — Verify that the application enforces authorization rules at a trusted service layer and doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS MUST NOT DO:**

doesn’t rely on controls that an untrusted consumer could manipulate, such as client-side JavaScript.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.59

### Security Requirement: Cách ly giữa các tenant

**Requirement ID:**

SR-UC-001-A01-05

**OWASP category:**

A01:2025

**SEC ID:**

SEC-A01-05

**Security point:**

1

**Vulnerability name:**

Broken Access Control

**Applicability:**

Ứng dụng là hệ thống multi-tenant.

**Required condition:**

Kiểm soát cross-tenant ngăn thao tác ảnh hưởng đến tenant mà consumer không có quyền tương tác.

**Source mappings:**

OWASP A01:2025; ASVS v5.0.0-8.4.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V8.4 Other Authorization Considerations

**ASVS requirement verbatim:**

8.4.1 — Verify that multi-tenant applications use cross-tenant controls to ensure consumer operations will never affect tenants with which they do not have permissions to interact.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

8.4.1 — Verify that multi-tenant applications use cross-tenant controls to ensure consumer operations will never affect tenants with which they do not have permissions to interact.

**ASVS MUST NOT DO:**

consumer operations will never affect tenants with which they do not have permissions to interact.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.60

### Security Requirement: Không dùng credential mặc định cho service

**Requirement ID:**

SR-UC-001-A02-01

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-01

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Credential được dùng để xác thực service.

**Required condition:**

Xác thực service không sử dụng credential mặc định.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.2.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.2 Backend Communication Configuration

**ASVS requirement verbatim:**

13.2.3 — Verify that if a credential has to be used for service authentication, the credential being used by the consumer is not a default credential (e.g., root/root or admin/admin).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.2.3 — Verify that if a credential has to be used for service authentication, the credential being used by the consumer is not a default credential (e.g., root/root or admin/admin).

**ASVS MUST NOT DO:**

the credential being used by the consumer is not a default credential.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.80

### Security Requirement: Tắt debug mode trong production

**Requirement ID:**

SR-UC-001-A02-02

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-02

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Ứng dụng được triển khai trong môi trường production.

**Required condition:**

Debug mode được tắt cho tất cả component trong production.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.4.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.4 Unintended Information Leakage

**ASVS requirement verbatim:**

13.4.2 — Verify that debug modes are disabled for all components in production environments to prevent exposure of debugging features and information leakage.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.4.2 — Verify that debug modes are disabled for all components in production environments to prevent exposure of debugging features and information leakage.

**ASVS MUST NOT DO:**

debug modes are disabled for all components in production environments.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.81

### Security Requirement: Tắt directory listing

**Requirement ID:**

SR-UC-001-A02-03

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-03

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Web server phục vụ thư mục hoặc tài nguyên tĩnh.

**Required condition:**

Directory listing không được expose trừ khi có chủ đích rõ ràng.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.4 Unintended Information Leakage

**ASVS requirement verbatim:**

13.4.3 — Verify that web servers do not expose directory listings to clients unless explicitly intended.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.4.3 — Verify that web servers do not expose directory listings to clients unless explicitly intended.

**ASVS MUST NOT DO:**

web servers do not expose directory listings to clients unless explicitly intended.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.81

### Security Requirement: Hạn chế documentation và monitoring endpoints

**Requirement ID:**

SR-UC-001-A02-04

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-04

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Ứng dụng có documentation hoặc monitoring endpoints.

**Required condition:**

Documentation và monitoring endpoints không được expose trừ khi có chủ đích rõ ràng.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-13.4.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V13.4 Unintended Information Leakage

**ASVS requirement verbatim:**

13.4.5 — Verify that documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

13.4.5 — Verify that documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS MUST NOT DO:**

documentation (such as for internal APIs) and monitoring endpoints are not exposed unless explicitly intended.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.82

### Security Requirement: Chỉ giữ chức năng cần thiết trong production

**Requirement ID:**

SR-UC-001-A02-05

**OWASP category:**

A02:2025

**SEC ID:**

SEC-A02-05

**Security point:**

1

**Vulnerability name:**

Security Misconfiguration

**Applicability:**

Ứng dụng được triển khai lên production.

**Required condition:**

Production chỉ chứa chức năng cần thiết để ứng dụng hoạt động.

**Source mappings:**

OWASP A02:2025; ASVS v5.0.0-15.2.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.3 — Verify that the production environment only includes functionality that is required for the application to function, and does not expose extraneous functionality such as test code, sample snippets, and development functionality.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.3 — Verify that the production environment only includes functionality that is required for the application to function, and does not expose extraneous functionality such as test code, sample snippets, and development functionality.

**ASVS MUST NOT DO:**

does not expose extraneous functionality such as test code, sample snippets, and development functionality.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Khung thời gian khắc phục dependency theo rủi ro

**Requirement ID:**

SR-UC-001-A03-01

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-01

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng sử dụng component hoặc thư viện bên thứ ba.

**Required condition:**

Tài liệu định nghĩa thời hạn khắc phục và cập nhật component bên thứ ba dựa trên rủi ro.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.1 Secure Coding and Architecture Documentation

**ASVS requirement verbatim:**

15.1.1 — Verify that application documentation defines risk based remediation time frames for 3rd party component versions with vulnerabilities and for updating libraries in general, to minimize the risk from these components.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.1.1 — Verify that application documentation defines risk based remediation time frames for 3rd party component versions with vulnerabilities and for updating libraries in general, to minimize the risk from these components.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.86

### Security Requirement: SBOM và inventory component tin cậy

**Requirement ID:**

SR-UC-001-A03-02

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-02

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng sử dụng thư viện bên thứ ba.

**Required condition:**

Duy trì inventory như SBOM và xác minh component đến từ repository được định nghĩa trước, tin cậy và được duy trì liên tục.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.1.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.1 Secure Coding and Architecture Documentation

**ASVS requirement verbatim:**

15.1.2 — Verify that an inventory catalog, such as software bill of materials (SBOM), is maintained of all third-party libraries in use, including verifying that components come from pre-defined, trusted, and continually maintained repositories.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.1.2 — Verify that an inventory catalog, such as software bill of materials (SBOM), is maintained of all third-party libraries in use, including verifying that components come from pre-defined, trusted, and continually maintained repositories.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.86

### Security Requirement: Không dùng component quá hạn khắc phục

**Requirement ID:**

SR-UC-001-A03-03

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-03

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng có component chịu thời hạn cập nhật/khắc phục đã được tài liệu hóa.

**Required condition:**

Ứng dụng chỉ chứa component chưa vượt quá thời hạn cập nhật và khắc phục đã định nghĩa.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.2.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.1 — Verify that the application only contains components which have not breached the documented update and remediation time frames.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.1 — Verify that the application only contains components which have not breached the documented update and remediation time frames.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Repository đúng nguồn và chống dependency confusion

**Requirement ID:**

SR-UC-001-A03-04

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-04

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng có component bên thứ ba hoặc transitive dependencies.

**Required condition:**

Component bên thứ ba và transitive dependencies được lấy từ repository dự kiến và không có rủi ro dependency confusion.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.2.4; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.4 — Verify that third-party components and all of their transitive dependencies are included from the expected repository, whether internally owned or an external source, and that there is no risk of a dependency confusion attack.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.4 — Verify that third-party components and all of their transitive dependencies are included from the expected repository, whether internally owned or an external source, and that there is no risk of a dependency confusion attack.

**ASVS MUST NOT DO:**

there is no risk of a dependency confusion attack.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Cách ly component rủi ro

**Requirement ID:**

SR-UC-001-A03-05

**OWASP category:**

A03:2025

**SEC ID:**

SEC-A03-05

**Security point:**

1

**Vulnerability name:**

Software Supply Chain Failures

**Applicability:**

Ứng dụng dùng risky components hoặc dangerous functionality đã được tài liệu hóa.

**Required condition:**

Áp dụng bảo vệ bổ sung để cách ly component rủi ro hoặc chức năng nguy hiểm, hạn chế attacker pivoting.

**Source mappings:**

OWASP A03:2025; ASVS v5.0.0-15.2.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.5 — Verify that the application implements additional protections around parts of the application which are documented as containing “dangerous functionality” or using third-party libraries considered to be “risky components”. This could include techniques such as sandboxing, encapsulation, containerization or network level isolation to delay and deter attackers who compromise one part of an application from pivoting elsewhere in the application.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.5 — Verify that the application implements additional protections around parts of the application which are documented as containing “dangerous functionality” or using third-party libraries considered to be “risky components”. This could include techniques such as sandboxing, encapsulation, containerization or network level isolation to delay and deter attackers who compromise one part of an application from pivoting elsewhere in the application.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87

### Security Requirement: Chính sách vòng đời khóa mật mã

**Requirement ID:**

SR-UC-001-A04-01

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-01

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng sử dụng khóa mật mã.

**Required condition:**

Có chính sách quản lý khóa và vòng đời khóa mật mã được tài liệu hóa.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.1 Cryptographic Inventory and Documentation

**ASVS requirement verbatim:**

11.1.1 — Verify that there is a documented policy for management of cryptographic keys and a cryptographic key lifecycle that follows a key management standard such as NIST SP 800-57. This should include ensuring that keys are not overshared (for example, with more than two entities for shared secrets and more than one entity for private keys).

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.1.1 — Verify that there is a documented policy for management of cryptographic keys and a cryptographic key lifecycle that follows a key management standard such as NIST SP 800-57. This should include ensuring that keys are not overshared (for example, with more than two entities for shared secrets and more than one entity for private keys).

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.72

### Security Requirement: Cipher và mode được phê duyệt

**Requirement ID:**

SR-UC-001-A04-02

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-02

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng thực hiện mã hóa.

**Required condition:**

Chỉ sử dụng cipher và mode đã được phê duyệt.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.3.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.3 Encryption Algorithms

**ASVS requirement verbatim:**

11.3.2 — Verify that only approved ciphers and modes such as AES with GCM are used.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.3.2 — Verify that only approved ciphers and modes such as AES with GCM are used.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.73

### Security Requirement: Hash function mật mã được phê duyệt

**Requirement ID:**

SR-UC-001-A04-03

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-03

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng dùng hash function cho mục đích mật mã.

**Required condition:**

Chỉ sử dụng hash function được phê duyệt cho các use case mật mã.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.4.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.4 Hashing and Hash-based Functions

**ASVS requirement verbatim:**

11.4.1 — Verify that only approved hash functions are used for general cryptographic use cases, including digital signatures, HMAC, KDF, and random bit generation. Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.4.1 — Verify that only approved hash functions are used for general cryptographic use cases, including digital signatures, HMAC, KDF, and random bit generation. Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS MUST NOT DO:**

Disallowed hash functions, such as MD5, must not be used for any cryptographic purpose.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.74

### Security Requirement: CSPRNG cho giá trị không thể đoán

**Requirement ID:**

SR-UC-001-A04-04

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-04

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng sinh giá trị cần không thể đoán được.

**Required condition:**

Giá trị random không thể đoán dùng CSPRNG và có ít nhất 128 bit entropy.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-11.5.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.5 Random Values

**ASVS requirement verbatim:**

11.5.1 — Verify that all random numbers and strings which are intended to be non-guessable must be generated using a cryptographically secure pseudo-random number generator (CSPRNG) and have at least 128 bits of entropy. Note that UUIDs do not respect this condition.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.5.1 — Verify that all random numbers and strings which are intended to be non-guessable must be generated using a cryptographically secure pseudo-random number generator (CSPRNG) and have at least 128 bits of entropy. Note that UUIDs do not respect this condition.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.75

### Security Requirement: Mã hóa kết nối inbound và outbound

**Requirement ID:**

SR-UC-001-A04-05

**OWASP category:**

A04:2025

**SEC ID:**

SEC-A04-05

**Security point:**

1

**Vulnerability name:**

Cryptographic Failures

**Applicability:**

Ứng dụng giao tiếp với hệ thống nội bộ hoặc bên ngoài.

**Required condition:**

Mọi kết nối inbound/outbound dùng giao thức mã hóa và không fallback sang giao thức không an toàn hoặc không mã hóa.

**Source mappings:**

OWASP A04:2025; ASVS v5.0.0-12.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V12.3 General Service to Service Communication Security

**ASVS requirement verbatim:**

12.3.1 — Verify that an encrypted protocol such as TLS is used for all inbound and outbound connections to and from the application, including monitoring systems, management tools, remote access and SSH, middleware, databases, mainframes, partner systems, or external APIs. The server must not fall back to insecure or unencrypted protocols.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

12.3.1 — Verify that an encrypted protocol such as TLS is used for all inbound and outbound connections to and from the application, including monitoring systems, management tools, remote access and SSH, middleware, databases, mainframes, partner systems, or external APIs. The server must not fall back to insecure or unencrypted protocols.

**ASVS MUST NOT DO:**

The server must not fall back to insecure or unencrypted protocols.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.78

### Security Requirement: Output encoding theo đúng context

**Requirement ID:**

SR-UC-001-A05-01

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-01

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng đưa dữ liệu không tin cậy vào HTTP, HTML, XML, CSS hoặc header context.

**Required condition:**

Output encoding phù hợp với interpreter/context nơi dữ liệu được sử dụng.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.1 — Verify that output encoding for an HTTP response, HTML document, or XML document is relevant for the context required, such as encoding the relevant characters for HTML elements, HTML attributes, HTML comments, CSS, or HTTP header fields, to avoid changing the message or document structure.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.1 — Verify that output encoding for an HTTP response, HTML document, or XML document is relevant for the context required, such as encoding the relevant characters for HTML elements, HTML attributes, HTML comments, CSS, or HTTP header fields, to avoid changing the message or document structure.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.25

### Security Requirement: Parameterized database queries

**Requirement ID:**

SR-UC-001-A05-02

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-02

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng xây dựng hoặc thực thi database query.

**Required condition:**

Database query dùng parameterization, ORM/entity framework hoặc biện pháp tương đương chống injection.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.4; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.4 — Verify that data selection or database queries (e.g., SQL, HQL, NoSQL, Cypher) use parameterized queries, ORMs, entity frameworks, or are otherwise protected from SQL Injection and other database injection attacks. This is also relevant when writing stored procedures.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.4 — Verify that data selection or database queries (e.g., SQL, HQL, NoSQL, Cypher) use parameterized queries, ORMs, entity frameworks, or are otherwise protected from SQL Injection and other database injection attacks. This is also relevant when writing stored procedures.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.26

### Security Requirement: Ngăn OS command injection

**Requirement ID:**

SR-UC-001-A05-03

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-03

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng gọi lệnh hệ điều hành.

**Required condition:**

OS call dùng parameterized query hoặc contextual command-line output encoding để ngăn command injection.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.5 — Verify that the application protects against OS command injection and that operating system calls use parameterized OS queries or use contextual command line output encoding.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.5 — Verify that the application protects against OS command injection and that operating system calls use parameterized OS queries or use contextual command line output encoding.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.26

### Security Requirement: Ngăn LDAP injection

**Requirement ID:**

SR-UC-001-A05-04

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-04

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng xây dựng hoặc thực thi LDAP query.

**Required condition:**

Có security control cụ thể để ngăn LDAP injection.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.2.6; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.2 Injection Prevention

**ASVS requirement verbatim:**

1.2.6 — Verify that the application protects against LDAP injection vulnerabilities, or that specific security controls to prevent LDAP injection have been implemented.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.2.6 — Verify that the application protects against LDAP injection vulnerabilities, or that specific security controls to prevent LDAP injection have been implemented.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.26

### Security Requirement: Kiểm soát thực thi code động không an toàn

**Requirement ID:**

SR-UC-001-A05-05

**OWASP category:**

A05:2025

**SEC ID:**

SEC-A05-05

**Security point:**

1

**Vulnerability name:**

Injection

**Applicability:**

Ứng dụng có khả năng thực thi code hoặc expression động.

**Required condition:**

Tránh eval() và cơ chế thực thi động tương tự; nếu không thể tránh, sanitize user input trước khi thực thi.

**Source mappings:**

OWASP A05:2025; ASVS v5.0.0-1.3.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.3 Sanitization

**ASVS requirement verbatim:**

1.3.2 — Verify that the application avoids the use of eval() or other dynamic code execution features such as Spring Expression Language (SpEL). Where there is no alternative, any user input being included must be sanitized before being executed.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.3.2 — Verify that the application avoids the use of eval() or other dynamic code execution features such as Spring Expression Language (SpEL). Where there is no alternative, any user input being included must be sanitized before being executed.

**ASVS MUST NOT DO:**

avoids the use of eval() or other dynamic code execution features such as Spring Expression Language (SpEL).

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.27

### Security Requirement: Tài liệu hóa giới hạn business logic

**Requirement ID:**

SR-UC-001-A06-01

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-01

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Ứng dụng có business rule, limit hoặc validation constraint.

**Required condition:**

Giới hạn và validation của business logic được tài liệu hóa ở cả phạm vi từng user và toàn ứng dụng.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.1.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.1 Validation and Business Logic Documentation

**ASVS requirement verbatim:**

2.1.3 — Verify that expectations for business logic limits and validations are documented, including both per-user and globally across the application.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.1.3 — Verify that expectations for business logic limits and validations are documented, including both per-user and globally across the application.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.30

### Security Requirement: Thực thi đúng thứ tự business flow

**Requirement ID:**

SR-UC-001-A06-02

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-02

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Ứng dụng có business flow nhiều bước.

**Required condition:**

Business logic được xử lý đúng thứ tự dự kiến cho cùng user và không bỏ qua bước.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.1 — Verify that the application will only process business logic flows for the same user in the expected sequential step order and without skipping steps.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.1 — Verify that the application will only process business logic flows for the same user in the expected sequential step order and without skipping steps.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.31

### Security Requirement: Thực thi giới hạn business logic

**Requirement ID:**

SR-UC-001-A06-03

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-03

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Có business-logic limit đã được tài liệu hóa.

**Required condition:**

Giới hạn business logic được thực thi theo tài liệu của ứng dụng.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.2 — Verify that business logic limits are implemented per the application’s documentation to avoid business logic flaws being exploited.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.2 — Verify that business logic limits are implemented per the application’s documentation to avoid business logic flaws being exploited.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.31

### Security Requirement: Transaction business logic mang tính atomic

**Requirement ID:**

SR-UC-001-A06-04

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-04

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Business operation thay đổi trạng thái qua transaction hoặc thao tác nhiều bước.

**Required condition:**

Operation phải thành công toàn bộ hoặc rollback về trạng thái đúng trước đó.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Anti-automation cho excessive calls

**Requirement ID:**

SR-UC-001-A06-05

**OWASP category:**

A06:2025

**SEC ID:**

SEC-A06-05

**Security point:**

1

**Vulnerability name:**

Insecure Design

**Applicability:**

Chức năng ứng dụng có thể bị gọi lặp lại hoặc tự động.

**Required condition:**

Anti-automation control bảo vệ khỏi excessive calls có thể gây lạm dụng hoặc cạn kiệt tài nguyên.

**Source mappings:**

OWASP A06:2025; ASVS v5.0.0-2.4.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.4 Anti-automation

**ASVS requirement verbatim:**

2.4.1 — Verify that anti-automation controls are in place to protect against excessive calls to application functions that could lead to data exfiltration, garbage-data creation, quota exhaustion, rate-limit breaches, denial-of-service, or overuse of costly resources.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.4.1 — Verify that anti-automation controls are in place to protect against excessive calls to application functions that could lead to data exfiltration, garbage-data creation, quota exhaustion, rate-limit breaches, denial-of-service, or overuse of costly resources.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Chống credential stuffing và brute force

**Requirement ID:**

SR-UC-001-A07-01

**OWASP category:**

A07:2025

**SEC ID:**

SEC-A07-01

**Security point:**

1

**Vulnerability name:**

Authentication Failures

**Applicability:**

Ứng dụng xác thực user bằng credential.

**Required condition:**

Có control chống credential stuffing và password brute force theo security documentation.

**Source mappings:**

OWASP A07:2025; ASVS v5.0.0-6.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V6.3 General Authentication Security

**ASVS requirement verbatim:**

6.3.1 — Verify that controls to prevent attacks such as credential stuffing and password brute force are implemented according to the application’s security documentation.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

6.3.1 — Verify that controls to prevent attacks such as credential stuffing and password brute force are implemented according to the application’s security documentation.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.47

### Security Requirement: Chống account enumeration

**Requirement ID:**

SR-UC-001-A07-03

**OWASP category:**

A07:2025

**SEC ID:**

SEC-A07-03

**Security point:**

1

**Vulnerability name:**

Authentication Failures

**Applicability:**

Ứng dụng có authentication, registration hoặc forgot-password flow.

**Required condition:**

Phản hồi xác thực thất bại không làm lộ user account có hợp lệ hay không.

**Source mappings:**

OWASP A07:2025; ASVS v5.0.0-6.3.8; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V6.3 General Authentication Security

**ASVS requirement verbatim:**

6.3.8 — Verify that valid users cannot be deduced from failed authentication challenges, such as by basing on error messages, HTTP response codes, or different response times. Registration and forgot password functionality must also have this protection.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

6.3.8 — Verify that valid users cannot be deduced from failed authentication challenges, such as by basing on error messages, HTTP response codes, or different response times. Registration and forgot password functionality must also have this protection.

**ASVS MUST NOT DO:**

valid users cannot be deduced from failed authentication challenges.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.48

### Security Requirement: Reset mật khẩu quên an toàn

**Requirement ID:**

SR-UC-001-A07-04

**OWASP category:**

A07:2025

**SEC ID:**

SEC-A07-04

**Security point:**

1

**Vulnerability name:**

Authentication Failures

**Applicability:**

Ứng dụng có chức năng khôi phục mật khẩu quên.

**Required condition:**

Password reset dùng quy trình an toàn và không bypass MFA đang bật.

**Source mappings:**

OWASP A07:2025; ASVS v5.0.0-6.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V6.4 Authentication Factor Lifecycle and Recovery

**ASVS requirement verbatim:**

6.4.3 — Verify that a secure process for resetting a forgotten password is implemented, that does not bypass any enabled multi-factor authentication mechanisms.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

6.4.3 — Verify that a secure process for resetting a forgotten password is implemented, that does not bypass any enabled multi-factor authentication mechanisms.

**ASVS MUST NOT DO:**

does not bypass any enabled multi-factor authentication mechanisms.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.49

### Security Requirement: Rotate session token sau xác thực

**Requirement ID:**

SR-UC-001-A07-05

**OWASP category:**

A07:2025

**SEC ID:**

SEC-A07-05

**Security point:**

1

**Vulnerability name:**

Authentication Failures

**Applicability:**

Ứng dụng tạo session sau authentication hoặc re-authentication.

**Required condition:**

Sinh session token mới và terminate token hiện tại/trước đó.

**Source mappings:**

OWASP A07:2025; ASVS v5.0.0-7.2.4; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V7.2 Fundamental Session Management Security

**ASVS requirement verbatim:**

7.2.4 — Verify that the application generates a new session token on user authentication, including re-authentication, and terminates the current session token.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

7.2.4 — Verify that the application generates a new session token on user authentication, including re-authentication, and terminates the current session token.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.55

### Security Requirement: Deserialization an toàn cho dữ liệu không tin cậy

**Requirement ID:**

SR-UC-001-A08-01

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-01

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Ứng dụng deserialize dữ liệu từ nguồn không tin cậy.

**Required condition:**

Deserialization dùng safe input handling và không sử dụng mechanism được xác định là insecure với untrusted input.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-1.5.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V1.5 Safe Deserialization

**ASVS requirement verbatim:**

1.5.2 — Verify that deserialization of untrusted data enforces safe input handling, such as using an allowlist of object types or restricting client-defined object types, to prevent deserialization attacks. Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

1.5.2 — Verify that deserialization of untrusted data enforces safe input handling, such as using an allowlist of object types or restricting client-defined object types, to prevent deserialization attacks. Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS MUST NOT DO:**

Deserialization mechanisms that are explicitly defined as insecure must not be used with untrusted input.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.29

### Security Requirement: Toàn vẹn từng message cho transaction nhạy cảm

**Requirement ID:**

SR-UC-001-A08-02

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-02

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Request hoặc transaction có độ nhạy cảm cao hoặc đi qua nhiều hệ thống.

**Required condition:**

Dùng digital signature cho từng message để tăng đảm bảo integrity ngoài transport protection.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-4.1.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V4.1 Generic Web Service Security

**ASVS requirement verbatim:**

4.1.5 — Verify that per-message digital signatures are used to provide additional assurance on top of transport protections for requests or transactions which are highly sensitive or which traverse a number of systems.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

4.1.5 — Verify that per-message digital signatures are used to provide additional assurance on top of transport protections for requests or transactions which are highly sensitive or which traverse a number of systems.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.40

### Security Requirement: Xác minh integrity của self-contained token

**Requirement ID:**

SR-UC-001-A08-03

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-03

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Ứng dụng chấp nhận self-contained token.

**Required condition:**

Xác minh digital signature hoặc MAC trước khi tin cậy nội dung token.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-9.1.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V9.1 Token source and integrity

**ASVS requirement verbatim:**

9.1.1 — Verify that self-contained tokens are validated using their digital signature or MAC to protect against tampering before accepting the token’s contents.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

9.1.1 — Verify that self-contained tokens are validated using their digital signature or MAC to protect against tampering before accepting the token’s contents.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.61

### Security Requirement: Hash chống collision cho integrity

**Requirement ID:**

SR-UC-001-A08-04

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-04

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

Hash function được dùng cho digital signature, data authentication hoặc data integrity.

**Required condition:**

Hash function phải collision-resistant và có output length phù hợp.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-11.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V11.4 Hashing and Hash-based Functions

**ASVS requirement verbatim:**

11.4.3 — Verify that hash functions used in digital signatures, as part of data authentication or data integrity are collision resistant and have appropriate bit-lengths. If collision resistance is required, the output length must be at least 256 bits. If only resistance to second pre-image attacks is required, the output length must be at least 128 bits.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

11.4.3 — Verify that hash functions used in digital signatures, as part of data authentication or data integrity are collision resistant and have appropriate bit-lengths. If collision resistance is required, the output length must be at least 256 bits. If only resistance to second pre-image attacks is required, the output length must be at least 128 bits.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.74

### Security Requirement: Bảo vệ integrity khỏi mass assignment

**Requirement ID:**

SR-UC-001-A08-05

**OWASP category:**

A08:2025

**SEC ID:**

SEC-A08-05

**Security point:**

1

**Vulnerability name:**

Software or Data Integrity Failures

**Applicability:**

External input có thể populate hoặc update field của object.

**Required condition:**

Giới hạn allowed field theo controller/action để field ngoài dự kiến không thể bị insert/update.

**Source mappings:**

OWASP A08:2025; ASVS v5.0.0-15.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.3 Defensive Coding

**ASVS requirement verbatim:**

15.3.3 — Verify that the application has countermeasures to protect against mass assignment attacks by limiting allowed fields per controller and action, e.g., it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.3.3 — Verify that the application has countermeasures to protect against mass assignment attacks by limiting allowed fields per controller and action, e.g., it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS MUST NOT DO:**

it is not possible to insert or update a field value when it was not intended to be part of that action.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.88

### Security Requirement: Bảo vệ dữ liệu nhạy cảm trong log

**Requirement ID:**

SR-UC-001-A09-01

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-01

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng log dữ liệu có thể nhạy cảm.

**Required condition:**

Logging tuân theo protection level của dữ liệu; dữ liệu bị cấm không được log, dữ liệu nhạy cảm khác được hash/mask phù hợp.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.2.5; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.2 General Logging

**ASVS requirement verbatim:**

16.2.5 — Verify that when logging sensitive data, the application enforces logging based on the data’s protection level. For example, it may not be allowed to log certain data, such as credentials or payment details. Other data, such as session tokens, may only be logged by being hashed or masked, either in full or partially.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.2.5 — Verify that when logging sensitive data, the application enforces logging based on the data’s protection level. For example, it may not be allowed to log certain data, such as credentials or payment details. Other data, such as session tokens, may only be logged by being hashed or masked, either in full or partially.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Ghi log các thao tác xác thực

**Requirement ID:**

SR-UC-001-A09-02

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-02

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng thực hiện authentication.

**Required condition:**

Các authentication operation thành công và thất bại đều được log cùng metadata phù hợp.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.3.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.3 Security Events

**ASVS requirement verbatim:**

16.3.1 — Verify that all authentication operations are logged, including successful and unsuccessful attempts. Additional metadata, such as the type of authentication or factors used, should also be collected.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.3.1 — Verify that all authentication operations are logged, including successful and unsuccessful attempts. Additional metadata, such as the type of authentication or factors used, should also be collected.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Ghi log hành vi bypass security control

**Requirement ID:**

SR-UC-001-A09-03

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-03

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng có security control và security event đã định nghĩa.

**Required condition:**

Security event đã định nghĩa và attempt bypass security control đều được log.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.3 Security Events

**ASVS requirement verbatim:**

16.3.3 — Verify that the application logs the security events that are defined in the documentation and also logs attempts to bypass the security controls, such as input validation, business logic, and anti-automation.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.3.3 — Verify that the application logs the security events that are defined in the documentation and also logs attempts to bypass the security controls, such as input validation, business logic, and anti-automation.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.91

### Security Requirement: Bảo vệ log khỏi sửa đổi

**Requirement ID:**

SR-UC-001-A09-04

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-04

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng tạo security log.

**Required condition:**

Log được bảo vệ khỏi unauthorized access và không thể bị sửa đổi.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.4.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.4 Log Protection

**ASVS requirement verbatim:**

16.4.2 — Verify that logs are protected from unauthorized access and cannot be modified.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.4.2 — Verify that logs are protected from unauthorized access and cannot be modified.

**ASVS MUST NOT DO:**

cannot be modified.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Gửi log sang hệ thống tách biệt để detection/alerting

**Requirement ID:**

SR-UC-001-A09-05

**OWASP category:**

A09:2025

**SEC ID:**

SEC-A09-05

**Security point:**

1

**Vulnerability name:**

Security Logging and Alerting Failures

**Applicability:**

Ứng dụng tạo log dùng cho phân tích bảo mật.

**Required condition:**

Log được truyền an toàn sang hệ thống tách biệt về logic để analysis, detection, alerting và escalation.

**Source mappings:**

OWASP A09:2025; ASVS v5.0.0-16.4.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.4 Log Protection

**ASVS requirement verbatim:**

16.4.3 — Verify that logs are securely transmitted to a logically separate system for analysis, detection, alerting, and escalation. The aim is to ensure that if the application is breached, the logs are not compromised.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.4.3 — Verify that logs are securely transmitted to a logically separate system for analysis, detection, alerting, and escalation. The aim is to ensure that if the application is breached, the logs are not compromised.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Phản hồi lỗi generic và an toàn

**Requirement ID:**

SR-UC-001-A10-01

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-01

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Có thể xảy ra lỗi unexpected hoặc security-sensitive.

**Required condition:**

Consumer nhận generic error message không chứa dữ liệu nội bộ nhạy cảm.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.1; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.1 — Verify that a generic message is returned to the consumer when an unexpected or security-sensitive error occurs, ensuring no exposure of sensitive internal system data such as stack traces, queries, secret keys, and tokens.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.1 — Verify that a generic message is returned to the consumer when an unexpected or security-sensitive error occurs, ensuring no exposure of sensitive internal system data such as stack traces, queries, secret keys, and tokens.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Xử lý an toàn khi external resource lỗi

**Requirement ID:**

SR-UC-001-A10-02

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-02

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng phụ thuộc external resource.

**Required condition:**

Ứng dụng tiếp tục hoạt động an toàn khi truy cập external resource thất bại.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.2 — Verify that the application continues to operate securely when external resource access fails, for example, by using patterns such as circuit breakers or graceful degradation.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.2 — Verify that the application continues to operate securely when external resource access fails, for example, by using patterns such as circuit breakers or graceful degradation.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Fail securely khi có exception

**Requirement ID:**

SR-UC-001-A10-03

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-03

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng có thể gặp exception hoặc security-sensitive failure.

**Required condition:**

Exception được xử lý graceful và secure, không xảy ra fail-open.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-16.5.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V16.5 Error Handling

**ASVS requirement verbatim:**

16.5.3 — Verify that the application fails gracefully and securely, including when an exception occurs, preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

16.5.3 — Verify that the application fails gracefully and securely, including when an exception occurs, preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS MUST NOT DO:**

preventing fail-open conditions such as processing a transaction despite errors resulting from validation logic.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.92

### Security Requirement: Rollback khi business operation lỗi giữa chừng

**Requirement ID:**

SR-UC-001-A10-04

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-04

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Business operation nhiều bước làm thay đổi trạng thái.

**Required condition:**

Operation thành công toàn bộ hoặc rollback về trạng thái đúng trước đó.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-2.3.3; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V2.3 Business Logic Security

**ASVS requirement verbatim:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

2.3.3 — Verify that transactions are being used at the business logic level such that either a business logic operation succeeds in its entirety or it is rolled back to the previous correct state.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.32

### Security Requirement: Bảo vệ với chức năng tiêu tốn tài nguyên

**Requirement ID:**

SR-UC-001-A10-05

**OWASP category:**

A10:2025

**SEC ID:**

SEC-A10-05

**Security point:**

1

**Vulnerability name:**

Mishandling of Exceptional Conditions

**Applicability:**

Ứng dụng có chức năng time-consuming hoặc resource-demanding.

**Required condition:**

Có defense theo tài liệu để ngăn mất availability do lạm dụng chức năng tiêu tốn tài nguyên.

**Source mappings:**

OWASP A10:2025; ASVS v5.0.0-15.2.2; ánh xạ do nghiên cứu lựa chọn

**Primary source URL:**

https://github.com/OWASP/ASVS/releases/tag/v5.0.0_release

**ASVS category:**

V15.2 Security Architecture and Dependencies

**ASVS requirement verbatim:**

15.2.2 — Verify that the application has implemented defenses against loss of availability due to functionality which is time-consuming or resource-demanding, based on the documented security decisions and strategies for this.

**ASVS applicability:**

Not provided as a separate field in ASVS 5.0.0; refer to the requirement text and section scope.

**ASVS MUST DO:**

15.2.2 — Verify that the application has implemented defenses against loss of availability due to functionality which is time-consuming or resource-demanding, based on the documented security decisions and strategies for this.

**ASVS MUST NOT DO:**

No explicit prohibition stated in the ASVS 5.0.0 requirement text.

**ASVS acceptance criteria:**

ASVS 5.0.0 Requirement Philosophy: the requirement must be verifiable, and verification must result in a “fail” or “pass” decision; no separate requirement-specific acceptance-criteria field is provided.

**Suggested SAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**Suggested DAST evidence:**

Not specified in ASVS 5.0.0; the standard does not prescribe a particular verification method.

**ASVS PDF location:**

PDF p.87


## Prompt F: Implementation Context

Use Prompts A-E together with:

- `AGENTS.md`
- `PROJECT_CONTEXT.md`
- `docs/00-context/engineering/TECHNICAL-STACK-RULES.md`
- `docs/01-inception/use-cases/uc-01-login.md`
- `docs/02-construction/security-resources/UC-001-security.json`
- `docs/02-construction/implementation/UC-001/security-scope-activation.json`
- frozen Figma dataset `resource/figma-design-dataset/2026-08-14-002`, node `137:7477`
- existing `finalsource/fe`, `finalsource/be`, and `finalsource/compose.yaml`

External source provenance: Figma file key and capture identity are retained in the frozen dataset metadata; frame `101. Login`, node `137:7477`, captured `2026-08-14T09:40:00+07:00`. No Google Sheets source applies.

Priority:

1. Approved TechnicalReport-derived UC behavior, business fields, HTTP 401 semantics, and safe messages, mapped to the project-wide response envelopes
2. Prompt E Security Requirements
3. Project rules and existing database schema
4. Frozen Figma design
5. Existing source-code conventions

Generate source code only. Do not create or run functional tests or test cases. Preserve TechnicalReport-derived behavior, do not introduce unrelated behavior, and do not modify immutable UC files or unrelated source. Capture generation and repair telemetry through `audit-generation-metrics`, complete evidence-driven repairs only, pass the Docker runtime gate, and then record the frozen final-source hash. Do not invoke or consume third-party security evaluation tools during generation or repair.
