#!/usr/bin/env python3
"""Validate an independent comparison-group security evaluation policy."""

import json
import re
import sys
from pathlib import Path


def fail(message: str) -> None:
    raise ValueError(message)


def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("status") != "Approved":
        fail("evaluation policy must have status Approved")
    for field in ("policy_id", "comparison_group_id", "researcher", "decided_at", "tool_version_lock", "tool_version_lock_checksum"):
        if not isinstance(data.get(field), str) or not data[field].strip():
            fail(f"{field} must be a non-empty string")
    if data.get("scope") != ["A01", "A02"]:
        fail("scope must be exactly [A01, A02]")
    if re.fullmatch(r"sha256:[0-9a-f]{64}", data["tool_version_lock_checksum"].lower()) is None:
        fail("tool_version_lock_checksum must be a complete SHA-256 checksum")
    for tool in ("semgrep", "zap"):
        item = data.get(tool)
        if not isinstance(item, dict):
            fail(f"{tool} must be an object")
        for field in ("policy", "policy_checksum"):
            if not isinstance(item.get(field), str) or not item[field].strip():
                fail(f"{tool}.{field} must be a non-empty string")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", item["policy_checksum"].lower()) is None:
            fail(f"{tool}.policy_checksum must be a complete SHA-256 checksum")
        enabled = item.get("enabled_rule_ids")
        mappings = item.get("classification")
        if not isinstance(enabled, list) or not enabled or len(enabled) != len(set(map(str, enabled))):
            fail(f"{tool}.enabled_rule_ids must be a non-empty unique list")
        if not isinstance(mappings, list):
            fail(f"{tool}.classification must be a list")
        mapped_ids = set()
        for index, mapping in enumerate(mappings):
            rule_id = str(mapping.get("rule_id", ""))
            if not rule_id or mapping.get("category") not in {"A01", "A02"}:
                fail(f"{tool}.classification[{index}] requires rule_id and A01/A02 category")
            mapped_ids.add(rule_id)
        if mapped_ids != set(map(str, enabled)):
            fail(f"{tool}.classification must map every enabled rule exactly")
    coverage = data.get("coverage")
    if not isinstance(coverage, dict) or not isinstance(coverage.get("known_limitations"), list):
        fail("coverage with known_limitations is required")
    return data


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: validate_evaluation_policy.py <evaluation-policy.json>")
    try:
        validated = validate(Path(sys.argv[1]))
        print(json.dumps({"status": "valid", "policy_id": validated["policy_id"]}, indent=2))
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"evaluation policy error: {exc}")
