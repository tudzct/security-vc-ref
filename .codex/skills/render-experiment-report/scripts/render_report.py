#!/usr/bin/env python3
import argparse
import hashlib
import json
from pathlib import Path


def scalar(value):
    if value is None:
        return "`null`"
    if isinstance(value, bool):
        return "`true`" if value else "`false`"
    text = str(value).replace("|", "\\|").replace("\n", " ")
    return text


def render(value, level=2):
    lines = []
    if isinstance(value, dict):
        for key, item in value.items():
            title = key.replace("_", " ").title()
            if isinstance(item, (dict, list)):
                lines.extend([f"{'#' * level} {title}", ""])
                lines.extend(render(item, min(level + 1, 6)))
            else:
                lines.append(f"- **{title}:** {scalar(item)}")
        lines.append("")
    elif isinstance(value, list):
        if not value:
            lines.extend(["- _(empty)_", ""])
        else:
            for index, item in enumerate(value, 1):
                if isinstance(item, (dict, list)):
                    lines.extend([f"{'#' * level} Item {index}", ""])
                    lines.extend(render(item, min(level + 1, 6)))
                else:
                    lines.append(f"- {scalar(item)}")
            lines.append("")
    else:
        lines.extend([scalar(value), ""])
    return lines


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    raw = args.input.read_bytes()
    data = json.loads(raw)
    for required in ("run_id", "uc_id", "status"):
        if required not in data:
            raise SystemExit(f"missing required field: {required}")
    output = args.output or args.input.with_suffix(".md")
    digest = hashlib.sha256(raw).hexdigest()
    lines = [
        f"# Experiment report — {data['run_id']}", "",
        f"- **Canonical JSON:** `{args.input.as_posix()}`",
        f"- **Canonical SHA-256:** `{digest}`",
        "- **Report type:** Deterministic on-demand view; not source of truth.", "",
    ]
    lines.extend(render(data))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
