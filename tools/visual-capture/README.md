# UC-001 Docker visual capture

Adapted from `VibeTestingFinmanRQ3Terra/tools/visual-capture`. It captures the existing run's frontend and compares it with the checksum-validated frozen Figma dataset. It does not modify application source or create a research run.

The frontend and backend must already be available on the Compose network. The capture uses the already installed Finman image `security-vibe-coding-visual-capture:latest`; record its immutable image ID with the result. Start the existing UC-001 frontend snapshot under the network alias `uc001-local-ui-review`, bound only to localhost if a host port is needed. The scripts do not create fixture accounts. The Sign In scenario explicitly captures the current placeholder, not a successful verification.

Run from the repository root (PowerShell), once per fresh evidence directory:

```powershell
./tools/visual-capture/run.ps1 -Scenario tools/visual-capture/uc001-sign-up.json -OutputDirectory docs/03-audit/UC-001/RUN-UC001-001/visual-sign-up
./tools/visual-capture/run.ps1 -Scenario tools/visual-capture/uc001-sign-in.json -OutputDirectory docs/03-audit/UC-001/RUN-UC001-001/visual-sign-in
./tools/visual-capture/run.ps1 -Scenario tools/visual-capture/uc001-verify.json -OutputDirectory docs/03-audit/UC-001/RUN-UC001-001/visual-verify
```

The tool requires a matching UC, mapped node, dataset manifest hash, checksums and natural viewport. It saves a screenshot and measurement without overwriting prior evidence. SSIM is the Finman mean RGB 8×8 non-overlapping block method. The frozen screenshots are smaller than their declared natural frame: the runtime image is resized with Lanczos to the reference dimensions, then incomplete edge blocks are excluded. The JSON records both dimensions and the exact crop; this adaptation limits direct comparison with unscaled Finman scores. SSIM is an auxiliary visual measurement, not the weighted UI accuracy metric, structural coverage, a flow assessment, or proof of source/image equivalence. The Verify scenario creates a unique synthetic account, uses the local Mailpit message in memory, and leaves that account in the local database; it records only sanitized status evidence, not credentials or verification code. A missing-session screenshot must not be scored as the Verify reference state.

## Import a researcher screenshot

Use the Python runtime with Pillow to retain a PNG or JPEG already saved by the researcher. Check the contents before importing and crop out the browser address bar, credentials, and account details. The destination directory must already exist under `docs/03-audit`.

```powershell
python tools/visual-capture/import_manual.py <saved-image.png> <audit-destination.png>
```

The command validates and copies the original image and prints the repository path, SHA-256, and image dimensions. Reimporting the same bytes is safe. A conflicting file at the destination is preserved. Use the printed metadata in the run evidence, and verify the runtime revision, viewport, and UI state independently.
