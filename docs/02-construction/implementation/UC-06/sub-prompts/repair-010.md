# repair-010 — preserve inset participant menu separators without adding height

Approved UC-06 parent prompt; run 100ms-uc06-20261028-01-r1. UI/ui_review; fingerprint mobile-participant-menu-separator-allocates-height. Prompt B frozen layout. Requested gpt-6.1-sol/high/standard; effective model/snapshot/reasoning and tokens unavailable.
Source before sha256:df4f3213acd88856ab189188787a90576feaea94835860b5b77d9e0244513140; automatic start 2026-10-29T12:57:09.010+07:00 / 1793253429010; system_timestamp_delta.
Evidence current natural renders docs/03-audit/UC-06/visual-20261029/6012-90833.png and6012-90905.png: first header bottom300 versus frozen299; broadcaster panel485 versus484, subsequent group590 versus588. Source border-b adds1px per auto-sized row while Figma strokes are inset. Previous005 excluded directional borders.

For only Snapshot125 and136 replace layout border-b with an absolutely positioned bottom separator of the same1px color and style. Keep all words/assets/padding/node IDs/hierarchy, semantic buttons, captured states and actions. No other components, API/schema/auth/business/dependency changes or tests/test cases. Docker lint/build, recreate current FE, capture two natural mobile frames and compare. Capture independent end then audit; preserve first_pass_security. This is invocation10/10; no repair011.
