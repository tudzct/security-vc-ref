# UC-06 repair-005 — inset stroke layout

Parent: approved UC-06 A-F prompt. Run 100ms-uc06-20261028-01-r1; ui/ui_review.
Fingerprint: captured-inset-stroke-counted-as-layout-border
Before sha256:fac617ccbd4cec8fe15602ed14eebd63e943ff039c367d9839b770db0b009575; start 2026-10-28T20:18:36.603+07:00 / 1793193516604 system_timestamp_delta.
Requested model gpt-6.1-sol/high/standard; effective telemetry unavailable.

Evidence: visual-comparison-final.json and paired toolbar/mobile participant screenshots. DOM icon buttons have42px outer size while captured controls are40px: CSS1px borders add2px to auto-sized captured padding/content, shifting rows/spacing cumulatively. Reference model uses inset strokes.

Replace only1px standalone border utilities in the activated captured components with equivalent inside outline strokes (same color/radius, offset-1px) without allocating layout space. Preserve explicit2px header strokes and shadows, all node IDs, actions, assets and data. No new behavior/API/schema or tests. Rebuild frontend, inspect affected toolbar/mobile references and remeasure.
