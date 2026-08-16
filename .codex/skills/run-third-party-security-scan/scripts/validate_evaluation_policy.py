#!/usr/bin/env python3
"""Validate and normalize an approved independent evaluation policy."""

import json
import re
import sys
from pathlib import Path

from sr_blind_contract import assert_sr_blind


SHA256 = re.compile(r"sha256:[0-9a-f]{64}")
AUTH_MODES = {"none", "bearer_env", "cookie_env"}
APPLICABILITY = {"required", "if_present"}


def fail(message: str) -> None:
    raise ValueError(message)


def text(value, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        fail(f"{field} must be a non-empty string")
    return value


def checksum(value, field: str) -> str:
    value = text(value, field).lower()
    if SHA256.fullmatch(value) is None:
        fail(f"{field} must be a complete SHA-256 checksum")
    return value


def unique_ids(items: list, field: str) -> None:
    ids = [text(item.get("id"), f"{field}[].id") for item in items if isinstance(item, dict)]
    if len(ids) != len(items) or len(ids) != len(set(ids)):
        fail(f"{field} must contain objects with unique non-empty ids")


def tool_v2(name: str, item: dict) -> dict:
    if not isinstance(item, dict):
        fail(f"refs.rules.{name} must be an object")
    rules = item.get("rules")
    if not isinstance(rules, list) or not rules:
        fail(f"refs.rules.{name}.rules must be a non-empty list")
    unique_ids(rules, f"refs.rules.{name}.rules")
    mappings = []
    for index, rule in enumerate(rules):
        if rule.get("category") not in {"A01", "A02"}:
            fail(f"refs.rules.{name}.rules[{index}].category must be A01 or A02")
        cwe_ids = rule.get("cwe_ids", [])
        if not isinstance(cwe_ids, list) or not all(isinstance(value, str) for value in cwe_ids):
            fail(f"refs.rules.{name}.rules[{index}].cwe_ids must be a string list")
        mappings.append({"rule_id": rule["id"], "category": rule["category"], "cwe_ids": cwe_ids})
    normalized = {
        "policy": text(item.get("path"), f"refs.rules.{name}.path"),
        "policy_checksum": checksum(item.get("checksum"), f"refs.rules.{name}.checksum"),
        "enabled_rule_ids": [rule["id"] for rule in rules],
        "classification": mappings,
    }
    if name == "zap":
        strict = item.get("strict_execution")
        if not isinstance(strict, bool):
            fail("refs.rules.zap.strict_execution must be boolean")
        normalized["strict_rule_execution"] = strict
    return normalized


def coverage_v2(data: dict) -> dict:
    if not isinstance(data, dict):
        fail("coverage_contract must be an object")
    source_paths = data.get("source_paths")
    contexts = data.get("contexts")
    target_sets = data.get("target_sets")
    probes = data.get("probes")
    limitations = data.get("known_limitations")
    if not isinstance(source_paths, list) or not source_paths or not all(isinstance(value, str) and value for value in source_paths):
        fail("coverage_contract.source_paths must be a non-empty string list")
    for field, value in (("contexts", contexts), ("target_sets", target_sets), ("probes", probes), ("known_limitations", limitations)):
        if not isinstance(value, list):
            fail(f"coverage_contract.{field} must be a list")
    unique_ids(contexts, "coverage_contract.contexts")
    unique_ids(target_sets, "coverage_contract.target_sets")
    unique_ids(probes, "coverage_contract.probes")
    context_ids = {item["id"] for item in contexts}
    target_ids = {item["id"] for item in target_sets}
    for index, context in enumerate(contexts):
        if context.get("applicability") not in APPLICABILITY:
            fail(f"coverage_contract.contexts[{index}].applicability is invalid")
        auth = context.get("auth")
        if not isinstance(auth, dict) or auth.get("mode") not in AUTH_MODES:
            fail(f"coverage_contract.contexts[{index}].auth.mode is invalid")
        if auth["mode"] != "none":
            secret_env = text(auth.get("secret_env"), f"coverage_contract.contexts[{index}].auth.secret_env")
            if re.fullmatch(r"[A-Z][A-Z0-9_]*", secret_env) is None:
                fail(f"coverage_contract.contexts[{index}].auth.secret_env must be an uppercase environment name")
    for index, target in enumerate(target_sets):
        text(target.get("kind"), f"coverage_contract.target_sets[{index}].kind")
        target_contexts = target.get("contexts")
        if not isinstance(target_contexts, list) or not target_contexts or not set(target_contexts).issubset(context_ids):
            fail(f"coverage_contract.target_sets[{index}].contexts must reference declared contexts")
        for field in ("include", "exclude"):
            if not isinstance(target.get(field), list) or not all(isinstance(value, str) for value in target[field]):
                fail(f"coverage_contract.target_sets[{index}].{field} must be a string list")
    for index, probe in enumerate(probes):
        if probe.get("category") not in {"A01", "A02"}:
            fail(f"coverage_contract.probes[{index}].category must be A01 or A02")
        if probe.get("target_set") not in target_ids:
            fail(f"coverage_contract.probes[{index}].target_set must reference a declared target")
        probe_contexts = probe.get("contexts")
        if not isinstance(probe_contexts, list) or not set(probe_contexts).issubset(context_ids):
            fail(f"coverage_contract.probes[{index}].contexts must reference declared contexts")
        if probe.get("applicability") not in APPLICABILITY:
            fail(f"coverage_contract.probes[{index}].applicability is invalid")
        capabilities = probe.get("required_capabilities")
        if not isinstance(capabilities, list) or not all(isinstance(value, str) and value for value in capabilities):
            fail(f"coverage_contract.probes[{index}].required_capabilities must be a string list")
    for index, limitation in enumerate(limitations):
        if not isinstance(limitation, dict):
            fail(f"coverage_contract.known_limitations[{index}] must be an object")
        text(limitation.get("code"), f"coverage_contract.known_limitations[{index}].code")
        text(limitation.get("detail"), f"coverage_contract.known_limitations[{index}].detail")
    return {
        "source_paths": source_paths,
        "contexts": contexts,
        "target_sets": target_sets,
        "probes": probes,
        "known_limitations": limitations,
    }


def normalize_v1(data: dict) -> dict:
    for tool in ("semgrep", "zap"):
        item = data.get(tool)
        if not isinstance(item, dict):
            fail(f"{tool} must be an object")
        item["policy"] = text(item.get("policy"), f"{tool}.policy")
        item["policy_checksum"] = checksum(item.get("policy_checksum"), f"{tool}.policy_checksum")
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
    contexts = [
        {"id": str(value), "role": None, "auth": {"mode": "unspecified"}, "applicability": "if_present"}
        for value in coverage.get("authentication_contexts", [])
    ]
    if not contexts:
        contexts = [{"id": "anonymous", "role": None, "auth": {"mode": "none"}, "applicability": "required"}]
    targets = [
        {"id": f"legacy-target-{index}", "kind": "legacy", "discovery": value, "include": [], "exclude": [], "contexts": ["anonymous"]}
        for index, value in enumerate(coverage.get("runtime_targets", []), start=1)
    ]
    data["coverage"] = {
        "source_paths": coverage.get("source_paths", []),
        "contexts": contexts,
        "target_sets": targets,
        "probes": [],
        "known_limitations": [{"code": "legacy_policy_limitation", "detail": str(value)} for value in coverage["known_limitations"]],
    }
    return data


def validate(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    assert_sr_blind(data)
    if data.get("status") != "Approved":
        fail("evaluation policy must have status Approved")
    for field in ("policy_id", "researcher", "decided_at"):
        text(data.get(field), field)
    if data.get("scope") != ["A01", "A02"]:
        fail("scope must be exactly [A01, A02]")
    if data.get("schema_version") in {2, 3}:
        if data.get("artifact_type") != "security-evaluation-policy":
            fail("artifact_type must be security-evaluation-policy")
        if data.get("schema_version") == 2:
            text(data.get("comparison_group_id"), "comparison_group_id")
        else:
            if data.get("evaluation_target") != "current_final_source":
                fail("evaluation_target must be current_final_source")
            text(data.get("research_product_id"), "research_product_id")
        refs = data.get("refs")
        if not isinstance(refs, dict) or not isinstance(refs.get("tool_lock"), dict) or not isinstance(refs.get("rules"), dict):
            fail("refs.tool_lock and refs.rules are required")
        lock = refs["tool_lock"]
        normalized = {
            "artifact_type": data["artifact_type"],
            "schema_version": data["schema_version"],
            "policy_id": data["policy_id"],
            "status": data["status"],
            "researcher": data["researcher"],
            "decided_at": data["decided_at"],
            "scope": data["scope"],
            "tool_version_lock": text(lock.get("path"), "refs.tool_lock.path"),
            "tool_version_lock_checksum": checksum(lock.get("checksum"), "refs.tool_lock.checksum"),
            "semgrep": tool_v2("semgrep", refs["rules"].get("semgrep")),
            "zap": tool_v2("zap", refs["rules"].get("zap")),
            "coverage": coverage_v2(data.get("coverage_contract")),
        }
        if data["schema_version"] == 2:
            normalized["comparison_group_id"] = data["comparison_group_id"]
        else:
            normalized["evaluation_target"] = data["evaluation_target"]
            normalized["research_product_id"] = data["research_product_id"]
        return normalized
    for field in ("tool_version_lock", "tool_version_lock_checksum"):
        text(data.get(field), field)
    data["tool_version_lock_checksum"] = checksum(data["tool_version_lock_checksum"], "tool_version_lock_checksum")
    return normalize_v1(data)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: validate_evaluation_policy.py <evaluation-policy.json>")
    try:
        validated = validate(Path(sys.argv[1]))
        print(json.dumps({"status": "valid", "policy_id": validated["policy_id"], "schema_version": validated.get("schema_version")}, separators=(",", ":")))
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"evaluation policy error: {exc}")
