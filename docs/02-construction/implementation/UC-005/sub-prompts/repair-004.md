# Repair 004 — UC-005 breadcrumb navigation

## Evidence

Visible browser accessibility evidence showed the UC-005 breadcrumb entries as plain text. The immutable UC requires the Shop breadcrumb to navigate to `/shop` and the category breadcrumb to `/shop?category=<categorySlug>`.

## Bounded repair

- Extend the shared breadcrumb prop to accept optional internal-link entries while retaining existing string entries.
- Supply safe fixed/internal destinations from ProductDetailPage, encoding the catalog category slug.
- Preserve the current visual treatment and all other layout behavior.
- Modify only `CliconAuthLayout.tsx`, `ProductDetailPage.tsx`, and the breadcrumb CSS rule.
- Do not add or run tests or test cases.

## Acceptance evidence

The Docker frontend build succeeds and browser accessibility evidence exposes Shop and category as internal links with the required destinations.
