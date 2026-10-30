# UC-06 repair-006 — desktop video aspect keeper

Parent approved UC-06 A-F. Run 100ms-uc06-20261028-01-r1; ui/ui_review.
Fingerprint desktop-video-aspect-keeper-collapsed
Before sha256:6c8d1521c04cdaabc697d8ac7a31cafc30fd964942c4fd837fafbfd37caaa46b; start 2026-10-28T20:24:31.030+07:00 / 1793193871030 system_timestamp_delta.
Requested gpt-6.1-sol high standard; effective/token telemetry unavailable.

Evidence visual-final/6007-87208.png vs frozen screenshot: right video tile height135px instead of matching adjacent16:9 tile. Captured rotated/container-query aspect keeper has an intrinsic135px height and does not expand with current tile width.

Restore16:9 sizing for desktop Aspect Ratio groups only, preserving explicit constrained sizes, mobile layout, image assets, overlays, controls, node hierarchy and behavior. No schema/API changes or tests. Rebuild current frontend and compare affected desktop states, then append timed UI repair. Do not tune source colors to compensate for browser screenshot color differences.
