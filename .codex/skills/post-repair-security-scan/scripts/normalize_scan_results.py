#!/usr/bin/env python3
"""Normalize independent Semgrep/ZAP A01/A02 evaluation results."""

import argparse
import json
from collections import Counter
from pathlib import Path

from validate_evaluation_policy import validate


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def raw_findings(semgrep: dict, zap: dict) -> list[dict]:
    findings = [
        {"tool": "semgrep", "rule_id": str(item.get("check_id", "")), "raw": item}
        for item in semgrep.get("results", [])
    ]
    for site in zap.get("site", []):
        for alert in site.get("alerts", []):
            findings.append({"tool": "zap", "rule_id": str(alert.get("pluginid", "")), "raw": alert})
    return findings


def classification_for(classifications: dict, tool: str, raw_rule_id: str):
    direct = classifications.get((tool, raw_rule_id))
    if direct or tool != "semgrep":
        return direct
    # Semgrep may namespace a local rule with its config directory (for example
    # `policy.project.a01.rule`). Accept only one unambiguous approved suffix.
    suffix_matches = [
        mapping for (mapped_tool, mapped_id), mapping in classifications.items()
        if mapped_tool == tool and raw_rule_id.endswith(f".{mapped_id}")
    ]
    return suffix_matches[0] if len(suffix_matches) == 1 else None


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--policy", required=True, type=Path)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--semgrep", required=True, type=Path)
    parser.add_argument("--zap", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    policy = validate(args.policy)
    manifest = load(args.manifest)
    findings = raw_findings(load(args.semgrep), load(args.zap))
    classifications = {}
    for tool in ("semgrep", "zap"):
        for item in policy[tool]["classification"]:
            classifications[(tool, str(item["rule_id"]))] = item

    normalized = []
    for index, finding in enumerate(findings, start=1):
        mapping = classification_for(classifications, finding["tool"], finding["rule_id"])
        if mapping:
            normalized.append({
                "finding_id": f"{finding['tool'].upper()}-{index:04d}",
                "tool": finding["tool"],
                "tool_rule_id": finding["rule_id"],
                "category": mapping["category"],
                "cwe_ids": mapping.get("cwe_ids", []),
                "status": "potential_finding",
                "triage": "pending_researcher",
            })
        else:
            normalized.append({
                "finding_id": f"{finding['tool'].upper()}-{index:04d}",
                "tool": finding["tool"],
                "tool_rule_id": finding["rule_id"],
                "category": None,
                "status": "unscored_observation",
                "triage": "outside_frozen_a01_a02_policy",
            })

    configured = [item for item in normalized if item["status"] == "potential_finding"]
    category_counts = Counter(item["category"] for item in configured)
    tool_counts = Counter(item["tool"] for item in configured)
    tools_complete = all(item.get("status") == "completed" for item in manifest.get("tools", {}).values())
    summary = {
        "schema_version": "3.0",
        "evaluation_type": "independent_final_source_security_tool_evaluation",
        "policy_id": policy["policy_id"],
        "source_revision": manifest.get("source", {}).get("after_hash"),
        "result": "potential_findings_detected" if configured else "no_finding_detected" if tools_complete else "scan_failed",
        "claim_limit": "No finding means only that configured rules found nothing within recorded coverage; it does not prove absence of A01/A02 vulnerabilities.",
        "potential_findings": len(configured),
        "by_category": {"A01": category_counts["A01"], "A02": category_counts["A02"]},
        "by_tool": {"semgrep": tool_counts["semgrep"], "zap": tool_counts["zap"]},
        "unscored_observations": sum(item["status"] == "unscored_observation" for item in normalized),
        "coverage": policy["coverage"],
        "tools": manifest.get("tools", {}),
        "run": {
            "uc_id": manifest.get("uc_id"),
            "run_id": manifest.get("run_id"),
            "started_at": manifest.get("started_at"),
            "ended_at": manifest.get("ended_at"),
            "source": manifest.get("source", {}),
            "deployment": manifest.get("deployment", {}),
            "evaluation_policy": manifest.get("evaluation_policy", {}),
            "tool_version_lock": manifest.get("tool_version_lock", {}),
        },
        "findings": normalized,
    }
    args.output.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
