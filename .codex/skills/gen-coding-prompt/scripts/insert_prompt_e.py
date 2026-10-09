#!/usr/bin/env python3
"""Insert the deterministic Prompt E projection into a prompt Draft."""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path


MARKER = "<!-- PROMPT_E_PROJECTION -->"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--renderer", required=True)
    parser.add_argument("--uc-id", required=True)
    parser.add_argument("--catalog", required=True)
    parser.add_argument("--selected", nargs="+", required=True)
    args = parser.parse_args()

    prompt_path = Path(args.prompt)
    content = prompt_path.read_text(encoding="utf-8")
    if content.count(MARKER) != 1:
        raise SystemExit(f"prompt must contain exactly one {MARKER} marker")

    command = [
        sys.executable,
        args.renderer,
        "--uc-id",
        args.uc_id,
        "--catalog",
        args.catalog,
        "--selected",
        *args.selected,
    ]
    completed = subprocess.run(command, check=True, capture_output=True)
    try:
        projection = completed.stdout.decode("utf-8").rstrip()
    except UnicodeDecodeError:
        # Windows console output from the renderer can use the active ANSI code
        # page for the MITRE copyright symbol even when source JSON is UTF-8.
        projection = completed.stdout.decode("cp1252").rstrip()
    prompt_path.write_text(content.replace(MARKER, projection) + ("" if content.endswith("\n") else "\n"), encoding="utf-8")
    print(f"inserted Prompt E projection for {len(args.selected)} SEC IDs into {prompt_path.as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
