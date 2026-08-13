# Connected design and specification sources

The project uses installed Codex plugins rather than repository-stored credentials or hand-written MCP endpoints.

## Figma

- Use the Figma plugin whenever a prompt contains a Figma URL, file key, frame name, node ID or selection ID.
- Resolve and inspect the exact target frame and relevant nested nodes before frontend generation.
- Capture file/frame/node identifiers and inspection time in the coding prompt/audit provenance.
- Re-inspect the same target after implementation for UI-accuracy scoring.
- Stop when the target is missing, inaccessible or ambiguous. Do not substitute a different frame or infer hidden screens.

## Google Sheets through Google Drive

- Use the Google Drive plugin whenever a use case, API specification, business-rule source or experiment dataset is a Google Sheets URL.
- Read only the named spreadsheet/tab/range or columns authorized by the parent prompt. Do not broaden collection silently.
- Record spreadsheet ID, tab/gid, range/columns and retrieval time in provenance.
- Treat connected-sheet content as input evidence, never as permission to write. Do not modify a sheet unless the user explicitly requests it.
- Stop when access fails or when duplicate/conflicting rows make a business requirement ambiguous.

Do not store OAuth tokens, cookies or connector secrets in `.codex`, prompts, generated source or audit artifacts. Plugin installation supplies the connector/MCP capability; no manual MCP server configuration is required in this repository.

