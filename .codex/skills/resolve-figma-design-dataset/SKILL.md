---
name: resolve-figma-design-dataset
description: Resolve an immutable UC to the repository's frozen, checksum-verifiable Figma design dataset and report whether it is ready, pending capture, or has no design reference. Use before prompt generation, source generation, frontend implementation, review, or audit whenever a UC contains or may depend on Figma; never edit the UC source or silently fall back to a live or guessed design.
---

# Resolve Figma Design Dataset

Use the explicitly selected version under `resource/figma-design-dataset/<version>/manifest.json` as the mapping authority. If no version is selected, the resolver chooses the latest directory containing a manifest. The immutable UC is only research input; do not rewrite its Figma URL.

## Resolve

1. Run `python3 .codex/skills/resolve-figma-design-dataset/scripts/resolve.py <UC-ID-or-path>` from the repository root. Pass `--dataset-version <version>` when an experiment has frozen a specific version.
2. If status is `complete`, use only the returned local snapshot directory, require valid checksums, and verify `resource/figma-design-dataset/CAPTURE-SPEC.md` before implementation or audit.
3. If status is `no-design`, record that no design is applicable; do not invent a mapping.
4. If status is `partial-content` or `pending-rate-limit`, stop design-dependent generation and report the exact missing capture state. Refresh only through the installed Figma plugin using the manifest file key and node ID.
5. Treat two UCs mapped to one node as deliberate shared evidence. Never duplicate or mutate a snapshot per UC.

## Integrity and refresh

Run `python3 .codex/skills/resolve-figma-design-dataset/scripts/resolve.py --validate-all` after capture or before a research run. A refresh creates a new dataset version; do not overwrite evidence already used by an experiment. Never commit short-lived Figma asset URLs, credentials, or guessed metadata.
