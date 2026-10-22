# Clicon Figma dataset

`clicon-v1-2026-09-21/` is an immutable, checksum-frozen snapshot imported from the pre-experiment Clicon baseline. Its checksum manifest validates without modification.

The snapshot preserves mappings for all 22 originally supplied Clicon candidates. The active experiment boundary in this repository is UC-001 through UC-020, matching `resource/clicon-spec/coverage-report.md`. UC-021 and UC-022 remain provenance-only records and must not be activated by a new experiment configuration.

New runs must explicitly reference a dataset version in their confirmed configuration or prompt. Do not auto-select this directory merely because it is present. Any refresh must create a new version from the approved mappings in `docs/00-context/FIGMA-LINK-REVIEW.md`; never overwrite this snapshot.
