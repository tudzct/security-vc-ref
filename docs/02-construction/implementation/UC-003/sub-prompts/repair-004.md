# repair-004 — footer selection marker

**Category:** UI
**Trigger:** ui_review
**Run:** RQ3-UC003-LUNA-MEDIUM-R1
**Source revision before repair:** `sha256:ee4308ad3849478b8b275b3abb03fee8a95b5e349cba680a93aace84d96ef7cd`

At the natural desktop reference viewports, the shared footer marks “Accessories” with a 24×32 px yellow block. The frozen recovery screenshots show a 24×2 px yellow horizontal line, vertically centered next to the item. This is a CSS rendering mismatch in `.footer-selected`.

Replace the left border block with a 24×2 px `#ebc80c` pseudo-element centered vertically; keep the text white and align it 8 px after the line. Do not change footer content or navigation. Do not create or run tests. Run frontend lint/build, rebuild Docker Compose, and visually verify the footer at the reference viewport.
