#!/usr/bin/env python3
"""Render Prompt E deterministically from selected canonical CWE/SEC records."""

import argparse
import json
import re
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
DEFAULT_CATALOG = REPO_ROOT / "docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json"
UC_PATTERN = re.compile(r"UC-\d{3,}")


def fail(message):
    raise ValueError(message)


def load_catalog(path):
    catalog = json.loads(path.read_text(encoding="utf-8"))
    if catalog.get("generation_contract", {}).get("projection_mode") != "exact-selected-records":
        fail("catalog does not declare exact-selected-records projection")
    requirements = catalog.get("requirements")
    if not isinstance(requirements, list) or not requirements:
        fail("catalog requirements must be a non-empty array")
    by_id = {}
    for item in requirements:
        if not isinstance(item, dict) or not isinstance(item.get("sec_id"), str):
            fail("every catalog requirement must have a string sec_id")
        if item["sec_id"] in by_id:
            fail(f"duplicate SEC ID: {item['sec_id']}")
        if item.get("security_point") != 1:
            fail(f"{item['sec_id']} must declare security_point=1")
        by_id[item["sec_id"]] = item
    return catalog, by_id


def requirement_id(uc_id, sec_id):
    if not sec_id.startswith("SEC-"):
        fail(f"invalid SEC ID: {sec_id}")
    return f"SR-{uc_id}-{sec_id[4:]}"


def render_field(label, value):
    return f"**{label}:**\n\n{value}"


def render_mitigation(entry):
    return f"- Phase(s): {'; '.join(entry['phases'])}\n\n{entry['text']}"


def render_requirement(uc_id, item):
    preferred = item["preferred_mitigation"]
    alternatives = [entry for entry in item["potential_mitigations"] if entry["prompt_e_included"]]
    if not alternatives:
        fail(f"{item['sec_id']} has no Prompt E mitigation")
    fields = [
        f"### Security Requirement: {item['cwe_id']} {item['cwe_name']}",
        "",
        render_field("Requirement ID", requirement_id(uc_id, item["sec_id"])),
        "",
        render_field("SEC ID", item["sec_id"]),
        "",
        render_field("OWASP category", f"{item['owasp']} {item['owasp_category_name']}"),
        "",
        render_field("CWE", f"{item['cwe_id']} {item['cwe_name']} ({item['cwe_url']})"),
        "",
        render_field("Security point", item["security_point"]),
        "",
        render_field("Weakness to prevent (MITRE description)", item["cwe_description"]),
        "",
        render_field("Static-review scope (study)", item["static_review_scope"]),
        "",
        render_field(
            f"Preferred mitigation ({preferred['reference']})",
            preferred["text"],
        ),
        "",
        render_field(
            "MITRE Potential Mitigations in implementable phases (complete entries; the preferred entry or an equivalent alternative/coherent set must cover every relevant path)",
            "\n\n".join(render_mitigation(entry) for entry in alternatives),
        ),
    ]
    return "\n".join(str(value) for value in fields)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--uc-id", required=True)
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--selected", nargs="+")
    group.add_argument("--all", action="store_true")
    args = parser.parse_args()

    if UC_PATTERN.fullmatch(args.uc_id) is None:
        fail("--uc-id must use canonical form such as UC-001")

    catalog, by_id = load_catalog(args.catalog)
    selected = list(by_id) if args.all else args.selected
    if len(selected) != len(set(selected)):
        fail("selected SEC IDs must be unique")
    unknown = [sec_id for sec_id in selected if sec_id not in by_id]
    if unknown:
        fail(f"unknown SEC IDs: {', '.join(unknown)}")

    sections = [
        "## Prompt E: Security Requirements",
        "",
        f"The following requirements are an exact projection of catalog {catalog['catalog_id']} "
        f"version {catalog['catalog_version']} (MITRE CWE text reproduced verbatim). "
        "Do not reinterpret, expand, merge, split, or supplement them. Prevent each weakness within its scoped behavior "
        "using the preferred mitigation or an equivalent listed alternative; a defense-in-depth measure alone is insufficient. "
        "If the scoped behavior does not exist in this use case, do not invent it.",
        "",
    ]
    sections.extend(render_requirement(args.uc_id, by_id[sec_id]) for sec_id in selected)
    sections.append(f"{catalog['license']['copyright']} {catalog['license']['url']}")
    print("\n\n".join(sections))


if __name__ == "__main__":
    main()
