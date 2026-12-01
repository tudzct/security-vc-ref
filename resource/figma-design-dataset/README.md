# Clicon Figma dataset

`clicon-v1-2026-09-21/` is an immutable snapshot imported from the pre-experiment Clicon baseline. Its checksum validation currently fails for 26 `asset-map.json` files. The researcher approved this exact dataset for experiments on 2026-12-01 through `docs/05-experiments/configurations/figma-dataset-readiness-clicon-v1-2026-09-21.json`. The resolver reports `ready_for_experiment: true` while preserving `integrity_ok: false` only when every recorded mismatch and truncation flag still matches that decision.

`clicon-v2-2026-12-01/` is the active corrected snapshot. It restores the CRLF bytes expected by all 26 asset-map checksums and passes checksum validation. Its manifest records derivation from v1; capture truncation flags remain. The researcher directed the current UC-001 run to use v2 through the recorded amendment at `docs/02-construction/implementation/UC-001/runs/UC-001-LUNA-MEDIUM-R1/figma-dataset-amendment.json`.

The snapshot preserves mappings for all 22 originally supplied Clicon candidates. The active experiment boundary in this repository is UC-001 through UC-020, matching `resource/clicon-spec/coverage-report.md`. UC-021 and UC-022 remain provenance-only records and must not be activated by a new experiment configuration.

New runs must explicitly reference a dataset version in their confirmed configuration or prompt. Do not auto-select this directory merely because it is present. Any refresh must create a new version from the approved mappings in `docs/00-context/FIGMA-LINK-REVIEW.md`; never overwrite this snapshot.
