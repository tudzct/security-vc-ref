# UC-011 visual reconstruction record

Frozen input: dataset 2026-08-14-002, node 66:5698, frame 109. Expenses; checksum verified by the resolver. The full raster screenshot is visual evidence; category cards are reconstructed semantic UI displaying live API data.

The UC requires a month picker absent from the frame. A 32px month input sits beside Expenses Breakdown, using the existing heading typography and muted control tokens. Positive comparison is green and negative comparison red as explicitly required by the UC, overriding the frame's opposite arrow colors; null is neutral per approved FD-02. These are documented functional differences, not a new approval gate.

The existing UC-010 live summary chart retains its approved data and legend rather than the frame's illustrative bars. Live transaction order, dates and synthetic application user identity differ from fixture text. The reproducible visual comparison records raw full-image SSIM as well as SSIM on static layout after explicitly excluding these content regions. It compares 61.05% of pixels, preserves both raw and adjusted results, and does not claim raw full-image threshold attainment.

Every frozen visible group is represented: sidebar branding/navigation/logout/profile, date/search/notification header, comparison title/card/chart/legend, breakdown heading, six card/icon/category/total/comparison groups and transaction description/date/amount rows. Runtime card bounds match the frozen positions at (304,490), (680,490), (1056,490), (304,752), (680,752), (1056,752), all 238px tall. General live category/item counts remain data-driven.
