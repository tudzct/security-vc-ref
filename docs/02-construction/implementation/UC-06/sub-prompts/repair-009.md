# repair-009 — remove PiP instance table stroke from layout allocation

Approved UC-06 parent prompt; run 100ms-uc06-20261028-01-r1. UI/ui_review, fingerprint pip-table-outer-dashed-stroke-allocates-layout. Prompt B frozen geometry. Requested gpt-6.1-sol/high/standard; effective model/snapshot/reasoning/tokens unavailable.
Source before sha256:f4817ebe2dc013c7b7eaf59ba638edcbaba71dd0b082a1d3b45c474253816a1d; automatic start 2026-10-29T12:56:09.989+07:00 / 1793253369990; system_timestamp_delta.
Evidence docs/03-audit/UC-06/visual-20261029/6007-87366.png and exact frozen reference: Instances has absolute left83/top25 plus CSS1px border, shifting rows to84/26; inset Figma stroke does not allocate layout. Existing repair005 did not cover standalone dashed table boundary.

Replace only Instances outer border with a same-color1px inset dashed outline retaining5px radius, rows, dimensions, assets and all nodes. No color tuning, public flow/API/schema/auth/dependencies or unrelated UI changes. No tests/test cases. Run Docker FE lint/build, recreate current frontend, compare exact natural table render; record independent end and append audit, preserve first_pass_security.
