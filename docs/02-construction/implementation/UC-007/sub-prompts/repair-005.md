# Repair 005 — show product images in order summary

- UC/run: UC-007 / RUN-UC007-001
- Category/trigger: ui / ui_review
- Fingerprint: checkout-summary-missing-product-image
- Parent prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Before revision: `sha256:eb5c060c91bcc481cd30821fe0baa4073785a825abfbd8cfffd17ba8369f70ca`
- Evidence: Figma node `493:15194` and the UC require summary product images and a neutral missing-image fallback, but `CheckoutPages.tsx` renders only text.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Render each summary product image using the existing safe local product-image convention and a neutral fallback on a missing or failed image. Preserve all business behavior and API contracts. Build the frontend through Docker. Do not create or run functional tests.
