# Authenticated tracks — prerequisite gate

Status: `not_implemented` until the researcher approves an exact runtime-only authentication contract.

Required decisions:

- FE or BE track and exact include/exclude scope.
- Authentication method: form, JSON request, browser session, script, JWT bearer, or cookie.
- Login request and non-secret field names.
- Logged-in and logged-out indicators that ZAP can verify.
- One dedicated non-production application user with least privilege.
- Runtime-only secret-delivery method; no secret may enter chat, Git, screenshots, reports, or receipts.
- Session handling, anti-CSRF behavior, logout detection, and refresh-token behavior.
- Seeded business objects required for valid requests.

After approval, create a distinct ZAP context and user, verify authentication manually, then repeat discovery/passive/active scanning with that user selected. Abort when authentication verification fails or repeated requests are redirected/returned as unauthenticated. Record protected operations actually exercised; an imported endpoint alone is not authenticated coverage.
