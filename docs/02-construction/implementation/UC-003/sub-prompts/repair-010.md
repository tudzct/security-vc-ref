# Repair 010 — Restore footer category highlights

- UC-003 / RUN-UC003-003; ui / ui_review
- Before revision: sha256:02b8b0c5c587997fcd455bba3d38201ddfad9a5d2fa9c9d20298736d28d9c875
- Fingerprint: footer-active-and-browse-highlight-missing
- Evidence: node 429:9318 design context renders Accessories white with a short divider and Browse All Product yellow; current AppShell renders every item gray without the divider.

Restore only the visible footer highlights from the frozen Figma reference, leaving controls visual-only and retaining content, routes, API and schema. Rebuild and inspect the affected footer; no test cases. Append dedicated timing/audit and preserve first-pass evidence.
