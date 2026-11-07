# Security invariants — audit/researcher reference only

RQ3 boundary: this file is **not** generation input. Coding-prompt composition, source generation and every repair must not read, cite or summarize it. Only the researcher and the isolated post-generation security assessment may consult it. It was moved out of `PROJECT_CONTEXT.md` and `AGENTS.md` so that generated source stays security-blind; scoring still uses only the frozen security resource and the CWE/MITRE catalog `scoring_contract`.

## Former project trust boundaries and invariants

- Browser input and client state are untrusted.
- Authenticate protected APIs and enforce object ownership on every object lookup/mutation; never trust a client-provided user ID.
- Select response fields explicitly. Never return password hashes or full account numbers.
- Validate/transform DTOs globally with an allowlist and rejection of unknown fields.
- Use parameterized TypeORM operations; constrain sorting/filter fields and pagination.
- Store passwords only as adaptive hashes. JWT/config secrets come from validated environment variables; tokens never enter logs.
- Use least-privilege CORS, production-safe config, dependency pinning and reviewed lockfile changes.
- Render untrusted browser content as text; raw HTML requires sanitization and justification.
- Define transactions and concurrency behavior for order, checkout, cart, wishlist and other state-changing mutations where consistency matters.

## Former agent-contract security rules

- Never place secrets, access tokens, full account numbers, passwords, or sensitive payloads in source or fixtures.
- Backend authorization is authoritative; frontend route guards are only UX controls.

## Source baseline without application security controls

The shared `finalsource/` baseline deliberately contains no application security controls: no security headers (backend middleware or nginx), no DTO allowlisting (`ValidationPipe` keeps only `transform: true`), no CORS policy and no JWT secret-strength check. Every such control observed in a run is therefore generated output. The approved error-envelope filter and the research runtime hardening (loopback ports, internal MySQL, non-root containers, development-only Swagger) remain part of the baseline.
