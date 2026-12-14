#!/usr/bin/env python3
"""Initialize a canonical run JSON from frozen inputs and first-pass assessments."""

from __future__ import annotations

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--configuration", required=True)
    parser.add_argument("--activation", required=True)
    parser.add_argument("--resource", required=True)
    parser.add_argument("--assessments", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    config_path = Path(args.configuration)
    activation_path = Path(args.activation)
    resource_path = Path(args.resource)
    assessments_path = Path(args.assessments)
    output_path = Path(args.output)
    config = json.loads(config_path.read_text(encoding="utf-8"))
    activation = json.loads(activation_path.read_text(encoding="utf-8"))
    resource = json.loads(resource_path.read_text(encoding="utf-8"))
    assessment_input = json.loads(assessments_path.read_text(encoding="utf-8"))

    config_checksum = f"sha256:{sha256(config_path)}"
    if config.get("status") != "Confirmed" or activation.get("configuration_checksum") != config_checksum:
        raise SystemExit("configuration or run activation is invalid")
    run_matches = [row for row in config["runs"] if row["run_id"] == activation["run_id"]]
    if len(run_matches) != 1 or run_matches[0]["uc_id"] != activation["uc_id"]:
        raise SystemExit("run assignment mismatch")
    run = run_matches[0]
    uc_matches = [row for row in config["use_cases"] if row["uc_id"] == activation["uc_id"]]
    if len(uc_matches) != 1:
        raise SystemExit("use-case configuration mismatch")

    assessment_by_sec = {row["sec_id"]: row for row in assessment_input["requirements"]}
    requirements = []
    source_revision = assessment_input["source_revision"]
    for requirement in resource["requirements"]:
        entry = requirement["catalog_entry"]
        assessment = assessment_by_sec.get(entry["sec_id"])
        if assessment is None:
            raise SystemExit(f"missing assessment for {entry['sec_id']}")
        check = assessment.get('counter_evidence_check')
        if not isinstance(check, dict) or not isinstance(check.get('locations_checked'), list) or not check['locations_checked'] or check.get('result') not in {'none_found', 'contradiction_found', 'not_applicable'} or not isinstance(check.get('observation'), str) or not check['observation'].strip():
            raise SystemExit(f"invalid structured counter_evidence_check for {entry['sec_id']}")
        row = {
            "sr_id": requirement["sr_id"],
            "sec_id": entry["sec_id"],
            "cwe_id": entry["cwe_id"],
            "category": entry["sec_id"][4:7],
            "applicability": assessment["applicability"],
            "applicability_basis": assessment["applicability_basis"],
            "status": assessment["status"],
            "evidence": [
                {
                    "type": evidence["type"],
                    "locator": evidence["locator"],
                    "observation": evidence["observation"],
                    "source_revision": source_revision,
                }
                for evidence in assessment["evidence"]
            ],
            "counter_evidence_check": assessment["counter_evidence_check"],
            "rationale": assessment["rationale"],
        }
        if assessment["status"] == "not_evaluable":
            row["not_evaluable_reason"] = assessment["not_evaluable_reason"]
        requirements.append(row)
    if set(assessment_by_sec) != {row["sec_id"] for row in requirements}:
        raise SystemExit("assessment SEC IDs do not exactly match the frozen resource")

    counts = Counter(row["status"] for row in requirements)
    category_counts = {}
    for number in range(1, 11):
        category = f"A{number:02d}"
        rows = [row for row in requirements if row["category"] == category]
        category_counts[category] = {
            "total": len(rows),
            "met": sum(row["status"] == "met" for row in rows),
            "unmet": sum(row["status"] == "unmet" for row in rows),
            "not_evaluable": sum(row["status"] == "not_evaluable" for row in rows),
        }
    not_evaluable_breakdown = {
        "not_applicable": sum(row.get("not_evaluable_reason") == "not_applicable" for row in requirements),
        "insufficient_evidence": sum(row.get("not_evaluable_reason") == "insufficient_evidence" for row in requirements),
    }
    wall = assessment_input["timing_wall_clock"]
    prompt_seconds = round((wall["prompt_generation_ended_epoch_ms"] - wall["prompt_generation_started_epoch_ms"]) / 1000, 3)
    initial_seconds = round((wall["initial_ended_epoch_ms"] - wall["initial_started_epoch_ms"]) / 1000, 3)

    model = {
        "requested_label": run["requested_label"],
        "requested_model_id": run["requested_model_id"],
        "requested_reasoning_effort": run["requested_reasoning_effort"],
        "requested_reasoning_mode": run["requested_reasoning_mode"],
        "effective_model_id": None,
        "effective_snapshot": None,
        "effective_reasoning_effort": None,
        "effective_unavailable_reason": "The local runner did not expose effective model telemetry to this task.",
        "codex_client_version": assessment_input["codex_client_version"],
    }
    run_json = {
        "run_id": run["run_id"],
        "run_status": "repair_required" if counts["unmet"] or counts["not_evaluable"] else "runtime_pending",
        "scoring_rules_version": 2,
        "model_selection_gate_version": 3,
        "experiment_configuration": {
            "configuration_id": config["configuration_id"],
            "comparison_group_id": config["comparison_group_id"],
            "researcher_id": config["researcher_id"],
            "artifact": config_path.as_posix(),
            "checksum": config_checksum,
            "run_activation": activation_path.as_posix(),
        },
        "uc_id": activation["uc_id"],
        "uc_name": assessment_input["uc_name"],
        "replicate_index": run["replicate_index"],
        "run_order": run["run_order"],
        "audit_protocol": config["audit_design"]["protocol"],
        "generation_model": model,
        "audit_model": {**model, "requested_label": "same-as-generation"},
        "codex_client": {"pre_generation_version": assessment_input["codex_client_version"]},
        "timing_method": "system_timestamp_delta",
        "timing_wall_clock": wall,
        "timing_provenance": assessment_input["timing_provenance"],
        "timing_seconds": {
            "prompt_generation": prompt_seconds,
            "initial": initial_seconds,
            "security_repairs": 0,
            "all_repairs": 0,
            "whole_uc": round(prompt_seconds + initial_seconds, 3),
        },
        "metrics_calculation": {
            "schema_version": 1,
            "calculator": ".codex/skills/audit-generation-metrics/scripts/calculate_metrics.py",
            "persisted": False,
        },
        "tokens": {
            "initial_input": None,
            "initial_output": None,
            "initial_total": None,
            "unavailable_reason": "The local generation runner did not expose per-turn input/output token counters.",
            "workflow_input": None,
            "workflow_output": None,
            "workflow_total": None,
            "workflow_tool_calls": None,
            "workflow_observation": None,
            "workflow_unavailable_reason": "Post-run workflow measurement is pending until terminal finalization.",
        },
        "first_pass_security": {
            "source_revision": source_revision,
            "total": len(requirements),
            "met": counts["met"],
            "unmet": counts["unmet"],
            "not_evaluable": counts["not_evaluable"],
            "not_evaluable_breakdown": not_evaluable_breakdown,
            "requirements": requirements,
        },
        "security": {
            "source_revision": source_revision,
            "catalog_version": resource["catalog_version"],
            "frozen_sec_ids": [row["sec_id"] for row in requirements],
            "total": len(requirements),
            "met": counts["met"],
            "unmet": counts["unmet"],
            "not_evaluable": counts["not_evaluable"],
            "not_evaluable_breakdown": not_evaluable_breakdown,
            "exclusions": [],
            "categories": category_counts,
            "requirements": requirements,
        },
        "repairs": [],
        "manual_estimates_minutes": [
            {"expert": "Expert 1", "minutes": None, "assumptions": ""},
            {"expert": "Expert 2", "minutes": None, "assumptions": ""},
            {"expert": "Expert 3", "minutes": None, "assumptions": ""},
        ],
        "ui_flow_metrics_version": 2,
        "ui_flow_assessment": {
            "source_revision": None,
            "ui": {"status": "pending"},
            "flow": {"status": "pending", "checkpoints": []},
        },
        "ui_accuracy_percent": None,
        "flow_accuracy_percent": None,
        "runtime_verification": {"status": "pending_researcher_authorization"},
        "complexity": {
            "components": {
                "actors": 0,
                "main_flow_steps": 1,
                "alternate_exception_flows": 2,
                "data_entities": 0,
                "integrations": 1,
                "security_sensitivity": 2,
                "ui_states": 2,
            },
            "total": 8,
            "level": "Medium",
            "rationale": "One application user, eight-step read flow, three alternate outcomes, FE/API/DB boundaries, financial ownership, and responsive loading/success/empty/error UI states.",
        },
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(run_json, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output": output_path.as_posix(), "met": counts["met"], "unmet": counts["unmet"], "not_evaluable": counts["not_evaluable"]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
