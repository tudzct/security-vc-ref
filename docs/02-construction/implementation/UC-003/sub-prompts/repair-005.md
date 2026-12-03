# Repair 005 — Restore footer column geometry

- UC-003 / RUN-UC003-003; ui / ui_review
- Before revision: sha256:933136b128822040a9d5e3db684190ce1c93e660eb1c08345a96e9ee06f4c45b
- Fingerprint: footer-equal-columns-wrap-popular-tags
- Evidence: reference dataset node 429:9318 footer design context specifies 312/200/200/200/312 px columns and 24 px gaps; 1920x1436 current-source browser capture shows five equal grid columns and popular tags wrapping into excess rows.

Adjust only desktop footer grid widths and gaps to follow the captured hierarchy and preserve responsive behavior and all content. Do not add navigation, change UC behavior, API or schema. Rebuild frontend and inspect. No test cases. Record dedicated timing and append audit.
