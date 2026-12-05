# repair-001 — Product breadcrumb

- Run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md
- Fingerprint: uc005-duplicate-account-breadcrumb.
- Before: sha256:df933fc1cbdf7890c3d14717b67c701a1e8eff26161617eb0bc46e69b737ea12.
- Start: 2026-12-04T12:10:34.987+07:00 / 1796361034987.
- Evidence: The UC-005 browser view displayed the shared shell's unrelated `Home › User Account` breadcrumb above the product-specific `Home › Shop › category › product` breadcrumb; AppShell renders the account breadcrumb on every non-shop route.
- Objective: Remove the unrelated shared breadcrumb on product-detail routes while preserving the product-specific breadcrumb, UC-defined navigation, and all other routes.
- Do not change schema, API, authentication, security requirements, or other unrelated UI. Do not create or run test cases. Rebuild the frontend and verify the corrected route when browser access allows.
