# UC-009 autonomous visual reconstruction record

Dataset `2026-08-14-002`, frame `106. Account Details`, node `416:7878` is checksum-valid and contains a flattened frame asset. Visible subgroups were reconstructed as semantic React components using existing sidebar/header icons and local fonts, with live account and transaction values. No researcher UI-mapping approval is required.

The immutable UC requires Description, which is absent from the captured table. Add it alongside the captured Date, Status, Transaction Type, Receipt and Amount columns using the existing table typography and spacing. Full account numbers replace the illustrative masked number because the UC explicitly requires the full value. Numeric amounts preserve stored values and do not imply a new currency conversion. The five-row state uses a compact 224px row area to fit the captured 412px history card. Fewer rows retain the reference row spacing.

Load More is visual-only because the UC defines at most five recent transactions and no pagination API. Search, notifications, profile menu and unrelated navigation remain visual-only. Balances/Transactions use existing routes; Edit/Remove retain previously approved flows. Loading, empty and error states reuse frame colors and card hierarchy.

Evidence: `docs/03-audit/UC-009/visual-comparison-final.json`, desktop/mobile/empty/forbidden/not-found screenshots, and `runtime-final.json`. Runtime natural viewport is 1440 × 1024; final luminance SSIM is 0.9006971718417583. At 390 × 844 the document remains 390px wide and the transaction table scrolls locally. Screenshot color/compression and dynamic content differ from the frozen image and remain documented limitations.
