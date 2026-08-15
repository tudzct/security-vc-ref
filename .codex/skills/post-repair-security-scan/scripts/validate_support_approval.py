#!/usr/bin/env python3
"""Validate a researcher-approved SR-to-tool mapping artifact."""

import json
import re
import sys
from pathlib import Path


def fail(message: str) -> None:
    raise ValueError(message)


def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("status") != "Approved":
        fail("tool-support artifact must have status Approved")
    for field in ("uc_id", "researcher", "decided_at", "security_resource", "tool_version_lock", "tool_version_lock_checksum"):
        if not isinstance(data.get(field), str) or not data[field].strip():
            fail(f"{field} must be a non-empty string")
    if re.fullmatch(r"sha256:[0-9a-f]{64}", data["tool_version_lock_checksum"].lower()) is None:
        fail("tool_version_lock_checksum must be a complete SHA-256 checksum")
    policy = data.get("tool_policy")
    if not isinstance(policy, dict):
        fail("tool_policy must be an object")
    for field in ("semgrep_image", "semgrep_policy", "semgrep_policy_checksum", "zap_image", "zap_policy", "zap_policy_checksum"):
        if not isinstance(policy.get(field), str) or not policy[field].strip():
            fail(f"tool_policy.{field} must be a non-empty string")
    for field in ("semgrep_image", "zap_image"):
        value = policy[field].lower()
        if any(token in value for token in (":latest", ":stable", ":weekly")) or ":<" in value:
            fail(f"tool_policy.{field} must use a pinned version or digest")
    for field in ("semgrep_policy_checksum", "zap_policy_checksum"):
        if re.fullmatch(r"sha256:[0-9a-f]{64}", policy[field].lower()) is None:
            fail(f"tool_policy.{field} must be a complete SHA-256 checksum")
    requirements = data.get("requirements")
    if not isinstance(requirements, list) or not requirements:
        fail("requirements must be a non-empty array")
    seen = set()
    for index, requirement in enumerate(requirements):
        prefix = f"requirements[{index}]"
        sr_id = requirement.get("sr_id")
        if not isinstance(sr_id, str) or not sr_id.startswith("SR-") or sr_id in seen:
            fail(f"{prefix}.sr_id must be a unique SR ID")
        seen.add(sr_id)
        if requirement.get("category") not in {"A01", "A02"}:
            fail(f"{prefix}.category must be A01 or A02")
        if requirement.get("support_status") != "supported":
            fail(f"{prefix}.support_status must be researcher-approved as supported")
        required_tools = requirement.get("required_tools")
        if not isinstance(required_tools, list) or not required_tools or not set(required_tools) <= {"sast", "dast"}:
            fail(f"{prefix}.required_tools must contain sast and/or dast")
        semgrep_ids = requirement.get("semgrep_rule_ids", [])
        zap_ids = requirement.get("zap_rule_ids", [])
        if not semgrep_ids and not zap_ids:
            fail(f"{prefix} must map at least one tool rule/check ID")
        if "sast" in required_tools and not semgrep_ids:
            fail(f"{prefix} requires SAST but has no Semgrep rule ID")
        if "dast" in required_tools and not zap_ids:
            fail(f"{prefix} requires DAST but has no ZAP rule/check ID")
        if requirement.get("decision_policy") != "all_required_tools_complete_and_no_mapped_finding":
            fail(f"{prefix}.decision_policy is unsupported")
        evidence = requirement.get("validation_evidence")
        required_evidence = ("rule_loaded", "execution_successful", "coverage_verified", "vulnerable_condition_detected", "safe_condition_not_flagged")
        if not isinstance(evidence, dict) or any(evidence.get(field) is not True for field in required_evidence):
            fail(f"{prefix}.validation_evidence must prove all required checks")
    return data


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: validate_support_approval.py <sr-tool-support.json>")
    try:
        validated = validate(Path(sys.argv[1]))
        print(json.dumps({"status": "valid", "uc_id": validated["uc_id"], "requirements": len(validated["requirements"])}, indent=2))
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"support approval error: {exc}")
