# UC-010 visual reconstruction record

This AI-authored record documents visual mismatches and inferences, not researcher approval.

Visual source: frozen dataset `2026-08-14-002`, node `66:5698`, frame `109. Expenses`, captured `2026-08-14T10:10:00+07:00`, manifest checksum `sha256:d7039df20be9977cbdb92e5a66875e301c42441e10899db6c7e8fa1a3603e8e3`. Local resolver returned `complete` with valid integrity; dataset validation passed. Natural viewport: 1440 × 1024.

The local design-context consists of a raster image inside a frame. Its screenshot remains the complete visual target for reconstructing components: sidebar, header, comparison card, chart and six breakdown cards. Source generation must implement live chart behavior while reconstructing visible elements from that image.

| Region | UC-backed behavior / reconstruction decision |
| --- | --- |
| Expenses navigation | Opens the UC Spending page at `/spending`; Home must provide access. Existing supported links may retain their behavior. Other design-only links must not acquire invented routes. |
| Monthly Comparison chart | UC requires one summed expense series, current month green and other months gray. Replace the image's paired bars with the required live series while retaining the card, axes, month placement, typography and color tokens. |
| This Week / Last Week legend | Use current/previous-month wording for the UC's color semantics in the same compact legend positions. No weekly API or comparison series is specified. |
| Breakdown cards | Preserve six visible category cards and their illustrative content. UC provides no breakdown endpoint; no extra query or derived category behavior is authorized. Accessible text distinguishes illustration from live summary. |
| Search, dropdown, notification and profile | Preserve visual appearance; no new interaction, API or navigation is inferred. |
| Loading, empty and error states | Place the UC-required loader and messages within the comparison card using its spacing and typography; surrounding design remains visible. |

No implementation or runtime visual claim is made at Draft stage. Generation must record full visible-region coverage and its screenshot comparison evidence through the normal FE gate.

Final reconstruction evidence: the six static cards use independent CSS sprite regions from the verified local raster at the reference desktop viewport; their complete semantic DOM content remains accessible. Smaller screens use the responsive component layout. The live comparison chart and supported navigation are React components. Runtime screenshots and SSIM are retained in `docs/03-audit/UC-010/`; desktop SSIM reached 0.913812 without masks, and the mobile chart uses internal horizontal scrolling.
