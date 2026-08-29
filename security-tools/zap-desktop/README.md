# ZAP Desktop evidence layout

Each scan uses one immutable identifier such as `ZAP-DESKTOP-2026-08-28-001`:

```text
security-tools/zap-desktop/runs/<RUN-ID>/
├── raw/
│   ├── session/       ZAP session database/files; Git-ignored
│   └── reports/       original exported reports; Git-ignored
├── evidence/
│   ├── receipt.json   sanitized canonical session record
│   └── report-sanitized.html  optional, reviewed before commit
└── inventory/
    └── addon-inventory.txt    sanitized core/add-on inventory
```

Prepare a run with:

```bash
python3 .codex/skills/guide-zap-desktop-scan/scripts/prepare_evidence_workspace.py <RUN-ID> <TRACK>
```

The command prints absolute paths suitable for copying directly into ZAP. For session persistence, paste the printed `session_base_path`; ZAP may create multiple companion files with that base name. At track completion, generate the required original report in `raw_report_directory`. Leave it Git-ignored unless the researcher later requests a sanitized tracked report in a selected format/template.

Do not commit `raw/`. Before committing anything under `evidence/` or `inventory/`, remove passwords, tokens, cookies, authorization headers, personal data, full account numbers and sensitive request/response bodies.
