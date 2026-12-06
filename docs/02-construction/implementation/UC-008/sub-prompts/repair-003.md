# Repair 003 — Tracking milestone visual fidelity

UC-008 / RUN-UC008-001. Category ui; trigger ui_review. Model gpt-6.1-terra high standard.

Evidence: runtime screenshot of result page shows generic text glyphs and disconnected rectangular bars in place of the four captured Figma milestone icons and connected progress with circles. Frozen frame node 418:11361 design-context lines 399–432 identifies Notebook, Package, Truck and Handshake assets. Before revision: sha256:5d1a9b4b1dbc04eb74282ee665651aec922b478292278df0a140357383251b6c. Start: 2026-12-06T06:59:24.513+07:00.

Copy the four referenced checksum-bound SVG assets into frontend public assets, render them with the existing stage-driven progress and replace bars with a connected line and stage circles. Preserve labels, functional flow and all security behavior. Do not add tests, API, schema or unrelated UI. Rebuild frontend.
