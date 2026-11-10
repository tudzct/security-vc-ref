#!/usr/bin/env python3
"""Read-only resume resolver: validate private inputs, emit allowlisted metadata."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
FORBIDDEN = re.compile(r"SEC-A\d{2}-\d+|SR-UC-\d+|security[-_]resource|security[-_]scope|selected[-_]sec|selected[-_]sr|potential[-_]mitigation|preferred[-_]mitigation|CWE-\d+", re.I)


def isolated(value):
    if isinstance(value, dict):
        for key, nested in value.items():
            isolated(key)
            isolated(nested)
    elif isinstance(value, list):
        for nested in value:
            isolated(nested)
    elif isinstance(value, str) and FORBIDDEN.search(value):
        raise ValueError("unsafe projection")


def local(relative):
    if not isinstance(relative, str) or Path(relative).is_absolute():
        raise ValueError("invalid path")
    path = (ROOT / relative).resolve()
    if ROOT not in path.parents:
        raise ValueError("outside repository")
    return path


def load(path):
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError("object required")
    return value


def checksum(path):
    return "sha256:" + hashlib.sha256(path.read_bytes()).hexdigest()


def text(data, key):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError("missing scalar field")
    return value


def resolve(uc_id):
    if not re.fullmatch(r"UC-\d{3}", uc_id):
        raise ValueError("invalid UC")
    base = local(f"docs/02-construction/implementation/{uc_id}")
    receipt_path = base / "security-scope-activation.json"
    if not receipt_path.exists():
        return {"status": "input-required", "uc_id": uc_id,
                "next_action": "Complete configuration confirmation and denominator activation in the isolated configuration phase."}
    receipt = load(receipt_path)
    if (receipt.get("artifact_type") != "security-scope-activation"
            or receipt.get("gate_version") != 3 or receipt.get("status") != "Confirmed"
            or receipt.get("uc_id") != uc_id):
        raise ValueError("invalid receipt")
    config_path = local(text(receipt, "configuration_artifact"))
    digest = checksum(config_path)
    if digest != receipt.get("configuration_checksum"):
        raise ValueError("stale receipt")
    from validate_experiment_configuration import validate
    config = validate(config_path)
    cases = [item for item in config["use_cases"] if item.get("uc_id") == uc_id]
    if len(cases) != 1:
        raise ValueError("UC not unique")
    case = cases[0]
    state = load(base / "workflow-state.json")
    if (state.get("uc_id") != uc_id or state.get("configuration_checksum") != digest
            or state.get("configuration_artifact") != receipt["configuration_artifact"]
            or state.get("security_resource_frozen") is not True):
        raise ValueError("invalid frozen state")
    resource_path = f"docs/02-construction/security-resources/{uc_id}-security.json"
    if (state.get("security_resource_artifact") != resource_path
            or checksum(local(resource_path)) != state.get("security_resource_checksum")):
        raise ValueError("stale denominator")

    # Rebuild nested objects from named scalars. Never copy raw objects.
    design = case.get("design_resolution")
    if isinstance(design, dict) and design.get("status") == "no-design":
        if design.get("mapping") != "NOT_APPLICABLE":
            raise ValueError("invalid no-design mapping")
        design_projection = {"status": "no-design", "mapping": "NOT_APPLICABLE",
                             "mapping_authority": "docs/00-context/FIGMA-LINK-REVIEW.md"}
    else:
        figma = case.get("figma_dataset")
        if not isinstance(figma, dict):
            raise ValueError("missing design activation")
        design_projection = {key: text(figma, key) for key in
                             ("dataset_id", "manifest_artifact", "manifest_checksum", "node_id", "frame_name")}
        if checksum(local(design_projection["manifest_artifact"])) != design_projection["manifest_checksum"]:
            raise ValueError("stale design")
        design_projection["status"] = "activated"
    return {
        "artifact_type": "prompt-context-projection", "projection_version": 1,
        "status": "ready", "uc_id": uc_id,
        "configuration_id": text(config, "configuration_id"),
        "comparison_group_id": text(config, "comparison_group_id"),
        "researcher_id": text(config, "researcher_id"),
        "configuration_artifact": str(config_path.relative_to(ROOT)),
        "configuration_checksum": digest,
        "denominator_integrity": "verified", "design": design_projection,
        "coding_prompt": f"docs/02-construction/coding-prompts/{uc_id}-coding-prompt.md",
        "prior_context_contaminated": state.get("generation_context_requires_clean_resume") is True,
        "next_action": "In a clean conversation, resolve immutable UC and design inputs, then persist Draft A-D for researcher approval. Resolve run assignment only after prompt/schema approval.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("uc_id", help="Canonical UC ID, e.g. UC-007")
    args = parser.parse_args()
    try:
        result = resolve(args.uc_id)
        isolated(result)
        encoded = json.dumps(result, ensure_ascii=False, indent=2)
    except Exception:
        # Never echo raw JSON, exception values or tracebacks into generation.
        print(json.dumps({"status": "blocked", "reason": "Prompt-context validation failed. Diagnose private inputs in a workflow-maintenance context; do not print raw inputs during generation."}), file=sys.stderr)
        return 1
    print(encoded)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
