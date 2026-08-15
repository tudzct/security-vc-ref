#!/usr/bin/env python3
"""Run approved post-repair Semgrep/ZAP Compose services without source mutation."""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from validate_support_approval import validate


EXCLUDED_PARTS = {"node_modules", "dist", ".env", ".git"}


def tree_hash(root: Path) -> str:
    digest = hashlib.sha256()
    for path in sorted(item for item in root.rglob("*") if item.is_file() and not EXCLUDED_PARTS.intersection(item.parts)):
        digest.update(path.relative_to(root).as_posix().encode())
        digest.update(b"\0")
        digest.update(path.read_bytes())
        digest.update(b"\0")
    return f"sha256:{digest.hexdigest()}"


def file_hash(path: Path) -> str:
    return f"sha256:{hashlib.sha256(path.read_bytes()).hexdigest()}"


def run(command: list[str], env: dict[str, str]) -> int:
    return subprocess.run(command, cwd=env["REPO_ROOT"], env=env, check=False).returncode


def image_id(image: str, env: dict[str, str]) -> Optional[str]:
    result = subprocess.run(["docker", "image", "inspect", "--format", "{{.Id}}", image], cwd=env["REPO_ROOT"], env=env, check=False, capture_output=True, text=True)
    return result.stdout.strip() or None


def env_port(path: Path, name: str, default: int) -> int:
    if not path.is_file():
        return default
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith(f"{name}="):
            value = stripped.split("=", 1)[1].strip()
            try:
                port = int(value)
            except ValueError as exc:
                raise SystemExit(f"scan error: {name} must be a valid port") from exc
            if not 1 <= port <= 65535:
                raise SystemExit(f"scan error: {name} must be a valid port")
            return port
    return default


def wait_for_url(url: str, timeout_seconds: int = 180) -> bool:
    deadline = time.monotonic() + timeout_seconds
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=5) as response:
                if 200 <= response.status < 500:
                    return True
        except (urllib.error.URLError, TimeoutError):
            pass
        time.sleep(2)
    return False


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--uc-id", required=True)
    parser.add_argument("--run-id", required=True)
    parser.add_argument("--approval", required=True, type=Path)
    parser.add_argument("--repair-status", required=True, choices=("completed", "completed_with_unresolved", "blocked_recorded"))
    args = parser.parse_args()

    repo = Path(__file__).resolve().parents[4]
    approval = validate(args.approval.resolve())
    if approval["uc_id"] != args.uc_id:
        raise SystemExit("scan error: approval UC ID does not match --uc-id")
    output = repo / "docs" / "03-audit" / "security-tools" / args.uc_id / args.run_id
    if output.exists() and any(output.iterdir()):
        raise SystemExit(f"scan error: immutable output directory is not empty: {output}")
    output.mkdir(parents=True, exist_ok=True)

    version_lock_path = repo / approval["tool_version_lock"]
    if not version_lock_path.is_file() or file_hash(version_lock_path) != approval["tool_version_lock_checksum"].lower():
        raise SystemExit(f"scan error: approved tool-version lock checksum does not match {version_lock_path}")
    version_lock = json.loads(version_lock_path.read_text(encoding="utf-8"))
    if approval["tool_policy"]["semgrep_image"] != version_lock.get("semgrep_image"):
        raise SystemExit("scan error: UC Semgrep image differs from the central tool-version lock")
    if approval["tool_policy"]["zap_image"] != version_lock.get("zap_image"):
        raise SystemExit("scan error: UC ZAP image differs from the central tool-version lock")

    for policy_name, checksum_name in (("semgrep_policy", "semgrep_policy_checksum"), ("zap_policy", "zap_policy_checksum")):
        policy_path = repo / approval["tool_policy"][policy_name]
        if not policy_path.is_file() or file_hash(policy_path) != approval["tool_policy"][checksum_name].lower():
            raise SystemExit(f"scan error: approved {policy_name} checksum does not match {policy_path}")

    before = tree_hash(repo / "finalsource")
    started = datetime.now(timezone.utc).astimezone().isoformat()
    env = os.environ.copy()
    env.update({
        "REPO_ROOT": str(repo),
        "SCAN_OUTPUT_DIR": str(output),
        "SEMGREP_IMAGE": version_lock["semgrep_image"],
        "ZAP_IMAGE": version_lock["zap_image"],
    })
    app_port = env_port(repo / "finalsource/.env", "APP_PORT", 8080)
    backend_port = env_port(repo / "finalsource/.env", "BACKEND_PORT", 3000)
    urls = {
        "frontend": f"http://localhost:{app_port}",
        "proxied_api_health": f"http://localhost:{app_port}/api/health",
        "backend_api_health": f"http://localhost:{backend_port}/api/health",
        "swagger_ui": f"http://localhost:{backend_port}/docs",
        "openapi_json": f"http://localhost:{backend_port}/docs-json",
    }
    base_compose = ["docker", "compose", "--env-file", "finalsource/.env", "-f", "finalsource/compose.yaml"]
    deployment_exit = run(base_compose + ["up", "--build", "-d", "database", "backend", "frontend"], env)
    if deployment_exit != 0:
        raise SystemExit("scan error: docker compose up failed; security tools were not started")
    print("Research environment is starting; the Compose stack will remain running after the scan.", flush=True)
    for label, url in urls.items():
        print(f"{label}: {url}", flush=True)
    frontend_ready = wait_for_url(urls["frontend"])
    backend_ready = wait_for_url(urls["backend_api_health"])
    if not frontend_ready or not backend_ready:
        raise SystemExit("scan error: FE/BE health verification failed; security tools were not started")
    print("FE and BE are reachable. Starting approved Semgrep and ZAP scans.", flush=True)

    scan_compose = ["docker", "compose", "--env-file", "finalsource/.env", "-f", "finalsource/compose.yaml", "-f", "security-tools/compose.security-scan.yaml", "run", "--rm"]
    semgrep_exit = run(scan_compose + ["semgrep"], env)
    zap_exit = run(scan_compose + ["zap"], env)
    after = tree_hash(repo / "finalsource")
    ended = datetime.now(timezone.utc).astimezone().isoformat()
    manifest = {
        "schema_version": "1.0",
        "uc_id": args.uc_id,
        "run_id": args.run_id,
        "evaluation_stage": "post_repair",
        "repair_loop_status": args.repair_status,
        "started_at": started,
        "ended_at": ended,
        "source": {"before_hash": before, "after_hash": after, "unchanged": before == after},
        "deployment": {
            "status": "completed",
            "compose_up_exit_code": deployment_exit,
            "frontend_health": "passed" if frontend_ready else "failed",
            "backend_health": "passed" if backend_ready else "failed",
            "urls": urls,
            "stack_left_running": True,
            "down_command": "docker compose --env-file finalsource/.env -f finalsource/compose.yaml down"
        },
        "tools": {
            "sast": {"name": "semgrep", "image": env["SEMGREP_IMAGE"], "image_id": image_id(env["SEMGREP_IMAGE"], env), "exit_code": semgrep_exit, "status": "completed" if semgrep_exit == 0 and (output / "semgrep.raw.json").exists() else "failed"},
            "dast": {"name": "zap", "image": env["ZAP_IMAGE"], "image_id": image_id(env["ZAP_IMAGE"], env), "exit_code": zap_exit, "status": "completed" if zap_exit in {0, 1, 2} and (output / "zap.raw.json").exists() else "failed"},
        },
        "policy": approval["tool_policy"],
        "tool_version_lock": {
            "path": approval["tool_version_lock"],
            "checksum": approval["tool_version_lock_checksum"],
            "lock_id": version_lock.get("lock_id")
        },
    }
    manifest_path = output / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if before != after:
        raise SystemExit("scan error: source hash changed during third-party tool execution")
    if manifest["tools"]["sast"]["status"] != "completed" or manifest["tools"]["dast"]["status"] != "completed":
        raise SystemExit(f"scan error: tool execution incomplete; inspect {manifest_path}")
    normalizer = Path(__file__).with_name("normalize_scan_results.py")
    normalized_path = output / "security-metrics.json"
    subprocess.run([sys.executable, str(normalizer), "--approval", str(args.approval.resolve()), "--manifest", str(manifest_path), "--semgrep", str(output / "semgrep.raw.json"), "--zap", str(output / "zap.raw.json"), "--output", str(normalized_path)], cwd=repo, check=True)
    print(json.dumps({"status": "completed", "research_environment": urls, "stack_left_running": True, "down_command": manifest["deployment"]["down_command"], "manifest": str(manifest_path), "security_metrics": str(normalized_path)}, indent=2))


if __name__ == "__main__":
    main()
