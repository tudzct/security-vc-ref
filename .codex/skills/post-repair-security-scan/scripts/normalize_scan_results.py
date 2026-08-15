#!/usr/bin/env python3
"""Normalize Semgrep/ZAP reports into one post-repair SR security result."""

import argparse
import json
from collections import Counter
from pathlib import Path

from validate_support_approval import validate


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def semgrep_findings(report: dict) -> list[dict]:
    return [{"tool": "semgrep", "rule_id": str(item.get("check_id", "")), "raw": item} for item in report.get("results", [])]


def zap_findings(report: dict) -> list[dict]:
    findings = []
    for site in report.get("site", []):
        for alert in site.get("alerts", []):
            findings.append({"tool": "zap", "rule_id": str(alert.get("pluginid", "")), "raw": alert})
    return findings


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--approval", required=True, type=Path)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--semgrep", required=True, type=Path)
    parser.add_argument("--zap", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    approval = validate(args.approval)
    manifest = load(args.manifest)
    tool_status = manifest.get("tools", {})
    source_unchanged = manifest.get("source", {}).get("unchanged") is True
    findings = semgrep_findings(load(args.semgrep)) + zap_findings(load(args.zap))
    normalized = []
    requirement_results = []

    for requirement in approval["requirements"]:
        semgrep_ids = {str(value) for value in requirement.get("semgrep_rule_ids", [])}
        zap_ids = {str(value) for value in requirement.get("zap_rule_ids", [])}
        mapped = [item for item in findings if (item["tool"] == "semgrep" and item["rule_id"] in semgrep_ids) or (item["tool"] == "zap" and item["rule_id"] in zap_ids)]
        for item in mapped:
            normalized.append({"finding_id": f"{item['tool'].upper()}-{len(normalized)+1:04d}", "tool": item["tool"], "tool_rule_id": item["rule_id"], "sr_id": requirement["sr_id"], "category": requirement["category"], "status": "detected_pending_researcher_triage"})
        required = requirement["required_tools"]
        completed = source_unchanged and all(tool_status.get(tool, {}).get("status") == "completed" for tool in required)
        status = "unmet" if mapped else "met" if completed else "not_evaluable"
        requirement_results.append({"sr_id": requirement["sr_id"], "sec_id": requirement.get("sec_id"), "category": requirement["category"], "status": status, "point": 1 if status == "met" else 0, "evidence_refs": [item["finding_id"] for item in normalized if item["sr_id"] == requirement["sr_id"]]})

    counts = Counter(item["status"] for item in requirement_results)
    categories = {}
    for category in sorted({item["category"] for item in requirement_results}):
        rows = [item for item in requirement_results if item["category"] == category]
        category_counts = Counter(item["status"] for item in rows)
        categories[category] = {"total": len(rows), "met": category_counts["met"], "unmet": category_counts["unmet"], "not_evaluable": category_counts["not_evaluable"]}
    output = {"evaluation_stage": "post_repair", "source_revision": manifest.get("source", {}).get("after_hash"), "total": len(requirement_results), "met": counts["met"], "unmet": counts["unmet"], "not_evaluable": counts["not_evaluable"], "categories": categories, "requirements": requirement_results, "findings": normalized}
    args.output.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    findings_path = args.output.with_name("findings.normalized.json")
    findings_path.write_text(json.dumps({"findings": normalized}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
