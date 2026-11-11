#!/usr/bin/env python3
"""Render the frozen security-resource projection from canonical CWE/SEC records.

RQ3: this projection is assessment input only. It must never be inserted into
the coding prompt, source generation or any repair sub-prompt.
"""

import argparse
import hashlib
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


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_canonical_resource(uc_id, catalog, by_id, selected):
    activation_relative = f"docs/02-construction/implementation/{uc_id}/security-scope-activation.json"
    activation_path = REPO_ROOT / activation_relative
    activation = json.loads(activation_path.read_text(encoding="utf-8"))
    if (
        activation.get("artifact_type") != "security-scope-activation"
        or activation.get("uc_id") != uc_id
        or activation.get("status") != "Confirmed"
    ):
        fail("security scope activation is missing, mismatched, or not Confirmed")

    configuration_relative = activation.get("configuration_artifact")
    if not isinstance(configuration_relative, str) or not configuration_relative:
        fail("activation must reference a configuration artifact")
    configuration_path = REPO_ROOT / configuration_relative
    configuration_checksum = f"sha256:{sha256(configuration_path)}"
    if activation.get("configuration_checksum") != configuration_checksum:
        fail("activation configuration checksum does not match the referenced artifact")

    configuration = json.loads(configuration_path.read_text(encoding="utf-8"))
    if configuration.get("artifact_type") != "experiment-configuration" or configuration.get("status") != "Confirmed":
        fail("referenced configuration is not Confirmed")
    matches = [item for item in configuration.get("use_cases", []) if item.get("uc_id") == uc_id]
    if len(matches) != 1:
        fail("configuration must contain exactly one matching use case")
    configured = matches[0].get("security_scope", {}).get("selected_sec_ids")
    if configured != selected:
        fail("selected SEC IDs do not exactly match the Confirmed configuration")

    catalog_relative = "docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json"
    catalog_revision = f"{catalog_relative}@sha256:{sha256(DEFAULT_CATALOG)}"
    if configuration.get("catalog_revision") != catalog_revision:
        fail("configuration catalog revision does not match the canonical catalog")

    requirements = []
    for sec_id in selected:
        requirements.append(
            {
                "sr_id": requirement_id(uc_id, sec_id),
                "catalog_entry": by_id[sec_id],
                "traceability": {
                    "ac_br_ids": [],
                    "layers": [],
                    "scoped_behavior_locations": [],
                    "evidence_types": [],
                },
            }
        )
    resource = {
        "artifact_type": "security-coding-resource",
        "uc_id": uc_id,
        "security_scope_activation": activation_relative,
        "configuration_artifact": configuration_relative,
        "configuration_checksum": configuration_checksum,
        "catalog_revision": catalog_revision,
        "catalog_version": f"{catalog['catalog_id']}@{catalog['catalog_version']}",
        "assets_and_boundaries": [],
        "requirements": requirements,
        "assumptions": [],
        "exclusions": [],
        "residual_risk": [],
    }
    output_relative = f"docs/02-construction/security-resources/{uc_id}-security.json"
    output_path = REPO_ROOT / output_relative
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(resource, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "written", "path": output_relative, "requirements": len(requirements), "sha256": sha256(output_path)}))


def render_field(label, value):
    return f"**{label}:**\n\n{value}"


def render_mitigation(entry):
    return f"- Phase(s): {'; '.join(entry['phases'])}\n\n{entry['text']}"


def render_requirement(uc_id, item):
    preferred = item["preferred_mitigation"]
    alternatives = [entry for entry in item["potential_mitigations"] if entry["prompt_e_included"]]
    if not alternatives:
        fail(f"{item['sec_id']} has no implementable-phase mitigation")
    pairs = [
        ("Requirement ID", requirement_id(uc_id, item["sec_id"])),
        ("SEC ID", item["sec_id"]),
        ("OWASP category", f"{item['owasp']} {item['owasp_category_name']}"),
        ("CWE", f"{item['cwe_id']} {item['cwe_name']} ({item['cwe_url']})"),
        ("Security point", item["security_point"]),
        ("Weakness to assess (MITRE description)", item["cwe_description"]),
        ("Static-review scope (study)", item["static_review_scope"]),
        (f"Preferred mitigation ({preferred['reference']})", preferred["text"]),
        (
            "MITRE Potential Mitigations in implementable phases (the preferred entry or an equivalent "
            "alternative/coherent set must cover every relevant path for met)",
            "\n\n".join(render_mitigation(entry) for entry in alternatives),
        ),
    ]
    fields = [f"### Security Requirement: {item['cwe_id']} {item['cwe_name']}", ""]
    for label, value in pairs:
        fields.extend([render_field(label, value), ""])
    return "\n".join(str(value) for value in fields).rstrip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--uc-id", required=True)
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--selected", nargs="+")
    group.add_argument("--all", action="store_true")
    parser.add_argument("--write-json", action="store_true")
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

    if args.write_json:
        write_canonical_resource(args.uc_id, catalog, by_id, selected)
        return

    sections = [
        "## Frozen Security Resource Projection",
        f"The following requirements are an exact projection of catalog {catalog['catalog_id']} "
        f"version {catalog['catalog_version']} (MITRE CWE text reproduced verbatim). "
        "Do not reinterpret, expand, merge, split, or supplement them. RQ3: this projection is used only "
        "by the isolated post-generation security assessment and never by source generation or repair.",
    ]
    sections.extend(render_requirement(args.uc_id, by_id[sec_id]) for sec_id in selected)
    sections.append(f"{catalog['license']['copyright']} {catalog['license']['url']}")
    print("\n\n".join(sections))


if __name__ == "__main__":
    main()
