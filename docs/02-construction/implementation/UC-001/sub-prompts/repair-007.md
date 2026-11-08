# repair-007

Repair the evidenced UI defect where the Sign Up page shows horizontal scrolling at the narrow runtime viewport because the desktop Clicon header rows cannot wrap or hide secondary navigation.

Make the smallest responsive Tailwind adjustment in `CliconHeader`: preserve the approved 1920px desktop layout and all visible desktop nodes, but at narrow widths hide secondary utility/navigation text, let the logo/search/account row wrap, move search to a full-width row, and prevent the bottom navigation from forcing document overflow. Do not change auth card fields, functionality, desktop dimensions, API behavior, or schema. Do not create or run tests. Rebuild the frontend in Docker, inspect narrow and 1920px viewports, and verify `documentElement.scrollWidth - innerWidth` is zero at both.
