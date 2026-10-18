#!/usr/bin/env python3
"""Create one local ZAP Desktop evidence workspace and print paste-ready paths."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


RUN_ID_PATTERN = re.compile(r"^[A-Z0-9][A-Z0-9._-]{4,79}$")
TRACKS = {
    "be-anonymous",
    "fe-anonymous",
    "be-authenticated",
    "fe-authenticated",
    "ownership-bola",
}


def repository_root() -> Path:
    return Path(__file__).resolve().parents[4]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("run_id")
    parser.add_argument("track", choices=sorted(TRACKS))
    args = parser.parse_args()

    if not RUN_ID_PATTERN.fullmatch(args.run_id):
        parser.error("run_id must be 5-80 uppercase letters, digits, dots, underscores or hyphens")

    root = repository_root()
    run_dir = root / "security-tools" / "zap-desktop" / "runs" / args.run_id
    raw_session = run_dir / "raw" / "session"
    raw_reports = run_dir / "raw" / "reports"
    evidence = run_dir / "evidence"
    inventory = run_dir / "inventory"

    for directory in (raw_session, raw_reports, evidence, inventory):
        directory.mkdir(parents=True, exist_ok=True)

    receipt_path = evidence / "receipt.json"
    if not receipt_path.exists():
        template_path = root / "templates" / "operations" / "zap-desktop-scan-session.template.json"
        receipt = json.loads(template_path.read_text(encoding="utf-8"))
        receipt["session_id"] = args.run_id
        receipt["track"]["id"] = args.track
        receipt["track"]["context"] = args.track
        receipt_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    paths = {
        "run_directory": str(run_dir),
        "session_base_path": str(raw_session / args.run_id),
        "raw_report_directory": str(raw_reports),
        "sanitized_evidence_directory": str(evidence),
        "addon_inventory_path": str(inventory / "addon-inventory.txt"),
        "receipt_path": str(receipt_path),
    }
    print(json.dumps(paths, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
