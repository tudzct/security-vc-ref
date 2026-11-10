#!/usr/bin/env python3
"""Build the canonical security resource from a confirmed configuration.

This is a deterministic projection: selected catalog entries are copied without
rewriting, while use-case-specific traceability remains separate metadata.
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--configuration", required=True)
    parser.add_argument("--activation", required=True)
    parser.add_argument("--catalog", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    configuration_path = Path(args.configuration)
    activation_path = Path(args.activation)
    catalog_path = Path(args.catalog)
    output_path = Path(args.output)

    configuration = json.loads(configuration_path.read_text(encoding="utf-8"))
    activation = json.loads(activation_path.read_text(encoding="utf-8"))
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))

    if configuration.get("status") != "Confirmed":
        raise SystemExit("configuration must be Confirmed")
    expected_checksum = f"sha256:{sha256(configuration_path)}"
    if activation.get("configuration_checksum") != expected_checksum:
        raise SystemExit("activation configuration checksum mismatch")
    if activation.get("status") != "Confirmed":
        raise SystemExit("activation must be Confirmed")

    uc_id = activation["uc_id"]
    use_cases = [item for item in configuration.get("use_cases", []) if item.get("uc_id") == uc_id]
    if len(use_cases) != 1:
        raise SystemExit(f"expected one configuration entry for {uc_id}")
    selected_ids = use_cases[0]["security_scope"]["selected_sec_ids"]

    entries = {entry["sec_id"]: entry for entry in catalog.get("requirements", [])}
    missing = [sec_id for sec_id in selected_ids if sec_id not in entries]
    if missing:
        raise SystemExit(f"selected SEC IDs missing from catalog: {missing}")
    if len(selected_ids) != len(set(selected_ids)):
        raise SystemExit("selected SEC IDs must be unique")

    requirements = []
    for sec_id in selected_ids:
        suffix = sec_id.removeprefix("SEC-")
        requirements.append(
            {
                "sr_id": f"SR-{uc_id}-{suffix}",
                "catalog_entry": entries[sec_id],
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
        "security_scope_activation": activation_path.as_posix(),
        "configuration_artifact": configuration_path.as_posix(),
        "configuration_checksum": expected_checksum,
        "catalog_revision": f"{catalog_path.as_posix()}@sha256:{sha256(catalog_path)}",
        "catalog_version": f"{catalog['catalog_id']}@{catalog['catalog_version']}",
        "assets_and_boundaries": [],
        "requirements": requirements,
        "assumptions": [],
        "exclusions": [],
        "residual_risk": [],
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(resource, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "written", "output": output_path.as_posix(), "requirements": len(requirements)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
