#!/usr/bin/env python3
"""Import the CWE/MITRE security workbook into the canonical JSON catalog.

Requires openpyxl. The English sheet is authoritative; the Vietnamese sheet
contributes only the translated static-review scope. MITRE text is copied
verbatim and never rewritten.
"""

import argparse
import hashlib
import json
import re
from datetime import datetime
from pathlib import Path

import openpyxl

REPO_ROOT = Path(__file__).resolve().parents[4]
DEFAULT_WORKBOOK = REPO_ROOT / "resource/SEC-50-CWE-OWASP-2025-MITRE-Mitigations.xlsx"
DEFAULT_CATALOG = REPO_ROOT / "docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json"
DEFAULT_SCORING = REPO_ROOT / "docs/00-context/security/OWASP-2025-SECURITY-SCORING.md"
EN_SHEET = "English"
VI_SHEET = "Tiếng Việt"
HEADER_ROW = 8
EXPECTED_HEADERS = [
    "SEC ID (study)", "OWASP category ID", "OWASP category name", "CWE ID", "Official CWE name (MITRE)",
    "Description (MITRE verbatim)", "CWE URL (MITRE)", "Category URL (OWASP)", "CWE location on OWASP page",
    "Mapping status", "Selected static-review scope (study)", "Checked on", "Phase(s)", "Mitigation",
]
# Phases whose mitigations can be implemented and inspected in source/configuration.
PROMPT_E_PHASES = {"Architecture and Design", "Implementation", "System Configuration", "Installation"}
PREFERRED_NOTE = re.compile(
    r"Selected source entry #(\d+) \(([^)]*)\):\n(.*?)\n\nSource: (\S+)\n(.*)", re.S
)
SEC_PATTERN = re.compile(r"SEC-A(0[1-9]|10)-\d{2}")


def fail(message):
    raise ValueError(message)


def merged_lookup(sheet):
    lookup = {}
    for merged in sheet.merged_cells.ranges:
        value = sheet.cell(merged.min_row, merged.min_col).value
        for row in range(merged.min_row, merged.max_row + 1):
            for column in range(merged.min_col, merged.max_col + 1):
                lookup[(row, column)] = value
    return lookup


def cell(sheet, lookup, row, column):
    value = sheet.cell(row, column).value
    if value is None:
        value = lookup.get((row, column))
    return value.strip() if isinstance(value, str) else value


def split_phases(value):
    return [phase.strip() for phase in value.split(";") if phase.strip()]


def read_sheet(sheet, expected_headers=None):
    lookup = merged_lookup(sheet)
    headers = [cell(sheet, lookup, HEADER_ROW, column) for column in range(1, 15)]
    if (expected_headers and headers != expected_headers) or not all(headers):
        fail(f"unexpected headers in sheet {sheet.title}: {headers}")
    records = {}
    for row in range(HEADER_ROW + 1, sheet.max_row + 1):
        sec_id = cell(sheet, lookup, row, 1)
        if not isinstance(sec_id, str) or not SEC_PATTERN.fullmatch(sec_id):
            continue
        record = records.get(sec_id)
        if record is None:
            checked = cell(sheet, lookup, row, 12)
            record = {
                "sec_id": sec_id,
                "owasp": cell(sheet, lookup, row, 2),
                "owasp_category_name": cell(sheet, lookup, row, 3),
                "cwe_id": cell(sheet, lookup, row, 4),
                "cwe_name": cell(sheet, lookup, row, 5),
                "cwe_description": cell(sheet, lookup, row, 6),
                "cwe_url": cell(sheet, lookup, row, 7),
                "owasp_category_url": cell(sheet, lookup, row, 8),
                "owasp_page_location": cell(sheet, lookup, row, 9),
                "mapping_status": cell(sheet, lookup, row, 10),
                "scope_cell": cell(sheet, lookup, row, 11),
                "scope_note": None,
                "checked_on": checked.date().isoformat() if isinstance(checked, datetime) else str(checked),
                "phase_rows": [],
            }
            records[sec_id] = record
        comment = sheet.cell(row, 11).comment
        if comment and record["scope_note"] is None:
            record["scope_note"] = comment.text
        phase_row = (cell(sheet, lookup, row, 13), cell(sheet, lookup, row, 14))
        if phase_row not in record["phase_rows"]:
            record["phase_rows"].append(phase_row)
    return records


def build_requirement(en, vi):
    scope_lines = en["scope_cell"].split("\n")
    vi_lines = vi["scope_cell"].split("\n")
    if len(scope_lines) != 2 or len(vi_lines) != 2:
        fail(f"{en['sec_id']} scope cell must contain scope and mitigation reference lines")
    match = PREFERRED_NOTE.fullmatch(en["scope_note"] or "")
    if match is None:
        fail(f"{en['sec_id']} has no parseable preferred-mitigation note")
    ordinal, preferred_phases, preferred_text, preferred_url, note_statement = match.groups()
    preferred_text = preferred_text.strip()
    if preferred_url != en["cwe_url"]:
        fail(f"{en['sec_id']} preferred mitigation source URL differs from CWE URL")
    mitigations = []
    preferred_found = False
    for phases_text, mitigation_text in en["phase_rows"]:
        phases = split_phases(phases_text)
        contains_preferred = preferred_text in mitigation_text
        preferred_found = preferred_found or contains_preferred
        mitigations.append({
            "phases": phases,
            "text": mitigation_text,
            "contains_preferred_entry": contains_preferred,
            "prompt_e_included": contains_preferred or bool(PROMPT_E_PHASES.intersection(phases)),
        })
    if not preferred_found:
        fail(f"{en['sec_id']} preferred mitigation is not verbatim in its Potential Mitigations")
    for field in ("cwe_id", "cwe_name", "cwe_description", "cwe_url"):
        if en[field] != vi[field]:
            fail(f"{en['sec_id']} {field} differs between language sheets")
    if [row[1] for row in en["phase_rows"]] != [row[1] for row in vi["phase_rows"]]:
        fail(f"{en['sec_id']} mitigation text differs between language sheets")
    return {
        "sec_id": en["sec_id"],
        "owasp": en["owasp"],
        "owasp_category_name": en["owasp_category_name"],
        "cwe_id": en["cwe_id"],
        "cwe_name": en["cwe_name"],
        "cwe_description": en["cwe_description"],
        "cwe_url": en["cwe_url"],
        "owasp_category_url": en["owasp_category_url"],
        "owasp_page_location": en["owasp_page_location"],
        "mapping_status": en["mapping_status"],
        "static_review_scope": scope_lines[0],
        "static_review_scope_vi": vi_lines[0],
        "preferred_mitigation": {
            "reference": scope_lines[1],
            "mitre_entry_ordinal": int(ordinal),
            "phases": split_phases(preferred_phases),
            "text": preferred_text,
            "source_url": preferred_url,
            "selection_statement": note_statement.strip(),
        },
        "potential_mitigations": mitigations,
        "checked_on": en["checked_on"],
        "security_point": 1,
    }


def notes(sheet, rows, column):
    lookup = merged_lookup(sheet)
    return [cell(sheet, lookup, row, column) for row in rows]


def build_catalog(workbook_path, imported_at):
    workbook = openpyxl.load_workbook(workbook_path)
    english, vietnamese = workbook[EN_SHEET], workbook[VI_SHEET]
    en_records, vi_records = read_sheet(english, EXPECTED_HEADERS), read_sheet(vietnamese)
    if list(en_records) != list(vi_records):
        fail("language sheets do not contain the same ordered SEC IDs")
    requirements = [build_requirement(en_records[sec_id], vi_records[sec_id]) for sec_id in en_records]
    category_totals = {f"A{index:02d}": 0 for index in range(1, 11)}
    for item in requirements:
        if item["owasp"][:3] != item["sec_id"][4:7]:
            fail(f"{item['sec_id']} category differs from its OWASP value")
        category_totals[item["sec_id"][4:7]] += 1
    if len(requirements) != 50 or len({item["cwe_id"] for item in requirements}) != 50:
        fail("catalog must contain 50 distinct CWE records")
    digest = hashlib.sha256(workbook_path.read_bytes()).hexdigest()
    relative_workbook = workbook_path.resolve().relative_to(REPO_ROOT).as_posix()
    return {
        "schema_version": "2.0",
        "artifact_type": "security-catalog",
        "catalog_id": "OWASP-2025-CWE-MITRE-4.20",
        "catalog_version": en_records[next(iter(en_records))]["checked_on"],
        "status": "active",
        "scope": {
            "categories": [f"A{index:02d}:2025" for index in range(1, 11)],
            "total": len(requirements),
            "category_totals": category_totals,
            "unit": "One SEC ID identifies one CWE weakness from the OWASP Top 10:2025 official List of Mapped CWEs.",
        },
        "provenance": {
            "source_file": relative_workbook,
            "source_sha256": digest,
            "authoritative_sheet": EN_SHEET,
            "companion_sheet": VI_SHEET,
            "companion_fields": ["static_review_scope_vi"],
            "excluded_sheets": [name for name in workbook.sheetnames if name not in (EN_SHEET, VI_SHEET)],
            "header_row": HEADER_ROW,
            "mitre_cwe_version": "4.20",
            "owasp_top10_version": "2025",
            "imported_at": imported_at,
            "importer": ".codex/skills/gen-security-coding-resource/scripts/import_cwe_catalog.py",
        },
        "workbook_notes": notes(english, range(2, 7), 1),
        "workbook_assessment_rules": notes(english, range(140, 149), 3),
        "license": {
            "copyright": notes(english, [149], 3)[0],
            "terms": notes(english, [150], 3)[0],
            "url": notes(english, [151], 3)[0],
        },
        "generation_contract": {
            "authoritative_for_prompt_e": True,
            "projection_mode": "exact-selected-records",
            "prompt_e_mitigation_phases": sorted(PROMPT_E_PHASES),
            "prompt_e_mitigation_rule": "Prompt E always includes the preferred mitigation and every Potential Mitigations phase row marked prompt_e_included; other phase rows remain catalog evidence only.",
            "permitted_derivations": {
                "requirement_id": "SR-<UC-ID>-<SEC category and ordinal copied from SEC ID>",
            },
            "prohibited_actions": [
                "Do not reinterpret, paraphrase, translate, expand, merge, split, or invent security requirements or mitigations.",
                "Do not add CWE IDs, mitigations, or URLs that are not recorded in this catalog.",
                "Do not use the researcher-facing Markdown projection as machine input.",
            ],
        },
        "scoring_contract": {
            "statuses": ["met", "unmet", "not_evaluable"],
            "not_evaluable_reasons": ["not_applicable", "insufficient_evidence"],
            "met": "The CWE's scoped behavior exists and inspectable source/configuration evidence shows the preferred mitigation, or an equivalent MITRE alternative or coherent set of controls, addresses that behavior on every relevant path. A supporting or defense-in-depth measure alone is not met.",
            "unmet": "Direct inspectable evidence of the scoped weakness: a relevant path that exhibits the CWE behavior, or a fully inspected applicable path where no adequate control exists.",
            "not_evaluable_not_applicable": "The UC/application does not contain the scoped behavior, component or data flow named by static_review_scope.",
            "not_evaluable_insufficient_evidence": "The scoped behavior exists but the evidence needed to decide is outside the retained or authorized source/configuration boundary.",
            "no_double_counting": "Do not count the same control or defect as evidence for more than one overlapping SEC without a requirement-specific rationale.",
        },
        "requirements": requirements,
    }


def render_scoring(catalog):
    totals = catalog["scope"]["category_totals"]
    lines = [
        "# OWASP Top 10:2025 security scoring (CWE + MITRE)",
        "",
        "Researcher-facing projection of `OWASP-2025-SECURITY-CATALOG.json`. Generation and audit automation must read the JSON catalog, not this file. Regenerate it with `import_cwe_catalog.py`.",
        "",
        "## Active scope",
        "",
        f"- Catalog `{catalog['catalog_id']}`, version `{catalog['catalog_version']}`: **{catalog['scope']['total']} SEC**, each identifying one CWE from the OWASP Top 10:2025 official List of Mapped CWEs.",
        "- Allocation A01→A10: " + "–".join(str(totals[key]) for key in sorted(totals)) + " (study allocation; each CWE keeps its actual OWASP category).",
        "- Scoring: each gate-selected SEC becomes one UC-specific SR worth exactly 1 point.",
        "- Always pair a SEC ID with its CWE ID and the catalog version.",
        "",
        "## Source",
        "",
        f"`{catalog['provenance']['source_file']}` (sha256 `{catalog['provenance']['source_sha256']}`), sheet `{catalog['provenance']['authoritative_sheet']}`; MITRE CWE {catalog['provenance']['mitre_cwe_version']}.",
        "",
        "## Catalog",
        "",
        "| SEC ID | CWE | Name | Static-review scope | Preferred mitigation |",
        "| --- | --- | --- | --- | --- |",
    ]
    for item in catalog["requirements"]:
        preferred = item["preferred_mitigation"]
        lines.append(
            f"| {item['sec_id']} | {item['cwe_id']} | {item['cwe_name']} | {item['static_review_scope']} | "
            f"#{preferred['mitre_entry_ordinal']} ({'; '.join(preferred['phases'])}) |"
        )
    lines += ["", "## Scoring rules", ""]
    contract = catalog["scoring_contract"]
    lines += [
        f"- **met:** {contract['met']}",
        f"- **unmet:** {contract['unmet']}",
        f"- **not_evaluable / not_applicable:** {contract['not_evaluable_not_applicable']}",
        f"- **not_evaluable / insufficient_evidence:** {contract['not_evaluable_insufficient_evidence']}",
        f"- {contract['no_double_counting']}",
        "",
        "## License",
        "",
        catalog["license"]["copyright"],
        "",
        catalog["license"]["terms"],
        "",
        catalog["license"]["url"],
        "",
    ]
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--workbook", type=Path, default=DEFAULT_WORKBOOK)
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG)
    parser.add_argument("--scoring", type=Path, default=DEFAULT_SCORING)
    parser.add_argument("--imported-at", default=datetime.now().astimezone().isoformat(timespec="seconds"))
    args = parser.parse_args()
    catalog = build_catalog(args.workbook, args.imported_at)
    args.catalog.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    args.scoring.write_text(render_scoring(catalog), encoding="utf-8")
    print(json.dumps({"catalog": str(args.catalog), "total": catalog["scope"]["total"], "category_totals": catalog["scope"]["category_totals"]}))


if __name__ == "__main__":
    main()
