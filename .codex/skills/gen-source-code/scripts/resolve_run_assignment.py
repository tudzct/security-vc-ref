#!/usr/bin/env python3
"""Validate a run activation and emit a security-free run/model projection."""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime
from pathlib import Path
from typing import Any


FORBIDDEN_KEY_PARTS = (
    "security",
    "scope",
    "selected_sec",
    "selected_sr",
    "category_total",
    "assessment",
    "scanner",
)


def load_object(path: Path) -> dict[str, Any]:
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError(f"Expected a JSON object: {path}")
    return value


def repository_root(start: Path) -> Path:
    for candidate in (start, *start.parents):
        if (candidate / ".git").exists() and (candidate / "PROJECT_CONTEXT.md").is_file():
            return candidate
    raise ValueError("Could not resolve repository root from run activation path")


def required_text(value: Any, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field} must be a non-empty string")
    return value.strip()


def assert_projection_isolated(value: Any, path: str = "projection") -> None:
    if isinstance(value, dict):
        for key, nested in value.items():
            lowered = str(key).lower()
            if any(part in lowered for part in FORBIDDEN_KEY_PARTS):
                raise ValueError(f"Forbidden security-selection key in projection: {path}.{key}")
            assert_projection_isolated(nested, f"{path}.{key}")
    elif isinstance(value, list):
        for index, nested in enumerate(value):
            assert_projection_isolated(nested, f"{path}[{index}]")
    elif isinstance(value, str):
        lowered = value.lower()
        if value.startswith("SEC-") or value.startswith("SR-") or "security-resource" in lowered:
            raise ValueError(f"Forbidden security-selection value in projection: {path}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("run_activation", type=Path, nargs="?")
    parser.add_argument("--activate-from", type=Path)
    parser.add_argument("--uc-id")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    if args.activate_from:
        config_path = args.activate_from.resolve()
        root = repository_root(config_path.parent)
        if root not in config_path.parents:
            raise ValueError("Configuration must remain inside repository")
        config = load_object(config_path)
        if config.get("status") != "Confirmed":
            raise ValueError("Configuration must be Confirmed")
        matches = [r for r in config.get("runs", []) if r.get("uc_id") == args.uc_id]
        if len(matches) != 1:
            raise ValueError("Automatic activation requires exactly one configured run for this UC")
        run_id = required_text(matches[0].get("run_id"), "run_id")
        if Path(run_id).name != run_id:
            raise ValueError("Invalid run identity")
        activation_path = root / "docs/02-construction/implementation" / args.uc_id / "runs" / run_id / "run-activation.json"
        receipt = {
            "artifact_type": "run-activation", "gate_version": 3,
            "uc_id": args.uc_id, "run_id": run_id,
            "configuration_artifact": str(config_path.relative_to(root)),
            "configuration_checksum": f"sha256:{hashlib.sha256(config_path.read_bytes()).hexdigest()}",
            "activated_at": datetime.now().astimezone().isoformat(), "status": "Confirmed",
        }
        if not activation_path.exists():
            activation_path.parent.mkdir(parents=True, exist_ok=True)
            activation_path.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    elif args.run_activation:
        activation_path = args.run_activation.resolve()
    else:
        parser.error("run_activation or --activate-from with --uc-id is required")
    activation = load_object(activation_path)
    if activation.get("status") != "Confirmed":
        raise ValueError("Run activation must be Confirmed")
    if activation.get("gate_version") != 3:
        raise ValueError("Run activation gate_version must be 3")

    root = repository_root(activation_path.parent)
    config_relative = required_text(activation.get("configuration_artifact"), "configuration_artifact")
    config_path = (root / config_relative).resolve()
    if root not in config_path.parents:
        raise ValueError("Configuration artifact must remain inside the repository")

    raw = config_path.read_bytes()
    actual_checksum = f"sha256:{hashlib.sha256(raw).hexdigest()}"
    expected_checksum = required_text(activation.get("configuration_checksum"), "configuration_checksum")
    if actual_checksum != expected_checksum:
        raise ValueError("Configuration checksum does not match run activation")

    configuration = json.loads(raw)
    if not isinstance(configuration, dict) or configuration.get("status") != "Confirmed":
        raise ValueError("Experiment configuration must be a Confirmed JSON object")

    run_id = required_text(activation.get("run_id"), "run_id")
    uc_id = required_text(activation.get("uc_id"), "uc_id")
    runs = configuration.get("runs")
    if not isinstance(runs, list):
        raise ValueError("Experiment configuration runs must be an array")
    matches = [run for run in runs if isinstance(run, dict) and run.get("run_id") == run_id]
    if len(matches) != 1:
        raise ValueError("Run activation must resolve exactly one configured run")
    run = matches[0]
    if run.get("uc_id") != uc_id:
        raise ValueError("Activated UC does not match configured run")

    audit_design = configuration.get("audit_design")
    if not isinstance(audit_design, dict):
        raise ValueError("audit_design must be an object")

    projection = {
        "artifact_type": "run-assignment-projection",
        "projection_version": 1,
        "configuration_id": required_text(configuration.get("configuration_id"), "configuration_id"),
        "comparison_group_id": required_text(configuration.get("comparison_group_id"), "comparison_group_id"),
        "researcher_id": required_text(configuration.get("researcher_id"), "researcher_id"),
        "configuration_artifact": config_relative,
        "configuration_checksum": actual_checksum,
        "run_activation": str(activation_path.relative_to(root)),
        "run_id": run_id,
        "uc_id": uc_id,
        "requested_label": required_text(run.get("requested_label"), "requested_label"),
        "requested_model_id": required_text(run.get("requested_model_id"), "requested_model_id"),
        "requested_reasoning_effort": required_text(run.get("requested_reasoning_effort"), "requested_reasoning_effort"),
        "requested_reasoning_mode": required_text(run.get("requested_reasoning_mode"), "requested_reasoning_mode"),
        "replicate_index": run.get("replicate_index"),
        "run_order": run.get("run_order"),
        "auditor_assignment": required_text(run.get("auditor_assignment"), "auditor_assignment"),
        "audit_protocol": required_text(audit_design.get("protocol"), "audit_design.protocol"),
    }
    if projection["audit_protocol"] == "fixed":
        auditor = audit_design.get("fixed_auditor")
        if not isinstance(auditor, dict):
            raise ValueError("Fixed protocol requires a fixed_auditor model")
        projection["audit_model"] = {
            field: required_text(auditor.get(field), f"audit_design.fixed_auditor.{field}")
            for field in ("requested_label", "requested_model_id", "requested_reasoning_effort", "requested_reasoning_mode")
        }
    for field in ("replicate_index", "run_order"):
        if not isinstance(projection[field], int) or projection[field] < 1:
            raise ValueError(f"{field} must be a positive integer")
    assert_projection_isolated(projection)

    encoded = json.dumps(projection, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        output_path = args.output.resolve()
        if root not in output_path.parents:
            raise ValueError("Projection output must remain inside the repository")
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(encoded, encoding="utf-8")
    else:
        print(encoded, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
