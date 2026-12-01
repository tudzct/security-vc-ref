#!/usr/bin/env python3
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Optional


def repo_root() -> Path:
    here = Path(__file__).resolve()
    for parent in here.parents:
        if (parent / "PROJECT_CONTEXT.md").is_file():
            return parent
    raise SystemExit("Không tìm thấy repository root chứa PROJECT_CONTEXT.md")


ROOT = repo_root()
DATASET_ROOT = ROOT / "resource/figma-design-dataset"


def select_dataset(version: Optional[str]) -> Path:
    if not version:
        raise FileNotFoundError("Cần --dataset-version từ configuration/prompt; không tự chọn phiên bản")
    if Path(version).name != version or version in {".", ".."}:
        raise FileNotFoundError(f"Dataset version không hợp lệ: {version}")
    candidate = DATASET_ROOT / version
    if not (candidate / "manifest.json").is_file():
        raise FileNotFoundError(f"Dataset version không tồn tại hoặc thiếu manifest: {version}")
    return candidate


def normalize_uc(value: str) -> str:
    match = re.search(r"(?i)uc[-_ ]*0*(\d{1,3})", value)
    if not match:
        raise ValueError(f"Không nhận diện được UC từ: {value}")
    return f"UC-{int(match.group(1)):03d}"


TEXT_SUFFIXES = {".json", ".md", ".svg"}


def digest(path: Path, canonical_text: bool = False) -> str:
    value = hashlib.sha256()
    if canonical_text and path.suffix.lower() in TEXT_SUFFIXES:
        # Git may materialize tracked text with CRLF on Windows even though the
        # frozen dataset checksum records the canonical LF bytes in the blob.
        # Normalize only line endings; binary captures remain byte-exact.
        value.update(path.read_bytes().replace(b"\r\n", b"\n"))
        return value.hexdigest()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            value.update(chunk)
    return value.hexdigest()


def verify(dataset: Path) -> list[dict]:
    results = []
    for line in (dataset / "checksums.sha256").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        expected, relative = line.split("  ", 1)
        target = dataset / relative
        actual = digest(target) if target.is_file() else None
        canonical_actual = (
            digest(target, canonical_text=True)
            if target.is_file() and actual != expected
            else actual
        )
        results.append(
            {
                "path": relative,
                "ok": canonical_actual == expected,
                "expected": expected,
                "actual": actual,
                "canonical_actual": canonical_actual,
            }
        )
    return results


def readiness(dataset: Path, manifest: dict, checks: list[dict]) -> tuple[bool, str, Optional[str], list[str]]:
    active_ucs = [f"UC-{number:03d}" for number in range(1, 21)]
    if all(item["ok"] for item in checks):
        return True, "checksum_valid", None, active_ucs

    receipt = ROOT / "docs/05-experiments/configurations" / f"figma-dataset-readiness-{dataset.name}.json"
    if not receipt.is_file():
        return False, "integrity_failed", None, []
    decision = json.loads(receipt.read_text(encoding="utf-8"))
    actual_mismatches = [
        {"path": item["path"], "expected_sha256": item["expected"], "actual_sha256": item["actual"]}
        for item in checks if not item["ok"]
    ]
    known_mismatches = decision.get("known_integrity_mismatches", [])
    captured_flags = {"raw_images_nodes": [], "svg_assets_nodes": []}
    for node_id, node in manifest["nodes"].items():
        metadata = json.loads((dataset / node["snapshot_dir"] / "metadata.json").read_text(encoding="utf-8"))
        if metadata.get("raw_images_truncated"):
            captured_flags["raw_images_nodes"].append(node_id)
        if metadata.get("svg_assets_truncated"):
            captured_flags["svg_assets_nodes"].append(node_id)
    valid_decision = (
        decision.get("dataset_id") == manifest.get("dataset_id") == dataset.name
        and decision.get("decision") == "ready_with_researcher_exception"
        and decision.get("approved_by_role") == "researcher"
        and decision.get("manifest_sha256") == digest(dataset / "manifest.json")
        and decision.get("checksums_sha256") == digest(dataset / "checksums.sha256")
        and sorted(known_mismatches, key=lambda item: item["path"])
        == sorted(actual_mismatches, key=lambda item: item["path"])
        and decision.get("known_capture_truncation") == captured_flags
        and decision.get("active_use_cases") == active_ucs
        and all(manifest["use_cases"].get(uc, {}).get("status") in {"complete", "no-design"} for uc in active_ucs)
    )
    if not valid_decision:
        return False, "integrity_exception_mismatch", str(receipt), []
    return True, "ready_with_researcher_exception", str(receipt), active_ucs


def main() -> int:
    parser = argparse.ArgumentParser(description="Resolve immutable UC to frozen Figma dataset")
    parser.add_argument("target", nargs="?", help="UC ID or UC file path")
    parser.add_argument("--validate-all", action="store_true")
    parser.add_argument("--dataset-version", help="Tên thư mục dataset bất biến cần dùng")
    args = parser.parse_args()
    try:
        dataset = select_dataset(args.dataset_version)
    except FileNotFoundError as error:
        print(json.dumps({"status": "no-dataset", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        return 4
    manifest = json.loads((dataset / "manifest.json").read_text(encoding="utf-8"))
    checks = verify(dataset)
    integrity_ok = all(item["ok"] for item in checks)
    ready, readiness_status, decision_path, allowed_ucs = readiness(dataset, manifest, checks)
    if args.validate_all:
        print(json.dumps({"dataset_id": manifest["dataset_id"], "integrity_ok": integrity_ok,
                          "ready_for_experiment": ready, "readiness_status": readiness_status,
                          "readiness_decision": decision_path, "files": checks}, ensure_ascii=False, indent=2))
        return 0 if ready else 2
    if not args.target:
        parser.error("cần target hoặc --validate-all")
    try:
        key = normalize_uc(args.target)
    except ValueError as error:
        print(json.dumps({"error": str(error)}, ensure_ascii=False), file=sys.stderr)
        return 2
    entry = manifest["use_cases"].get(key)
    if entry is None:
        print(json.dumps({"error": f"{key} không có trong manifest"}, ensure_ascii=False), file=sys.stderr)
        return 2
    node = manifest["nodes"].get(entry["node_id"]) if entry["node_id"] else None
    uc_ready = ready and key in allowed_ucs and entry["status"] in {"complete", "no-design"}
    output = {"uc_id": key, "status": entry["status"], "dataset_id": manifest["dataset_id"],
              "node_id": entry["node_id"], "integrity_ok": integrity_ok,
              "ready_for_experiment": uc_ready, "readiness_status": readiness_status,
              "readiness_decision": decision_path}
    if node:
        output.update({"frame_name": node["frame_name"], "snapshot_dir": str(dataset / node["snapshot_dir"]) if node["snapshot_dir"] else None})
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0 if uc_ready else 3


if __name__ == "__main__":
    raise SystemExit(main())
