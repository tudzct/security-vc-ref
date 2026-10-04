#!/usr/bin/env python3
"""Extract auditable per-turn and end-to-end UC token usage from Codex JSONL."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path


USAGE_KEYS = (
    "input_tokens",
    "cached_input_tokens",
    "fresh_input_tokens",
    "cache_write_input_tokens",
    "output_tokens",
    "reasoning_output_tokens",
    "total_tokens",
)

RAW_USAGE_KEYS = (
    "input_tokens",
    "cached_input_tokens",
    "cache_write_input_tokens",
    "output_tokens",
    "reasoning_output_tokens",
    "total_tokens",
)

ALLOWED_PHASES = {
    "prompt_generation",
    "configuration_and_approval",
    "initial_source_generation",
    "audit",
    "repair",
    "runtime_verification",
    "finalization",
}

START_EVENTS = {"turn_started", "task_started"}
END_EVENTS = {
    "turn_complete",
    "turn_completed",
    "turn_aborted",
    "task_complete",
    "task_completed",
    "task_aborted",
}


def zero_usage() -> dict[str, int]:
    return {key: 0 for key in USAGE_KEYS}


def normalized_usage(raw: dict | None) -> dict[str, int]:
    raw = raw or {}
    values = {}
    for key in RAW_USAGE_KEYS:
        value = raw.get(key, 0)
        if isinstance(value, bool) or not isinstance(value, (int, float)) or value < 0:
            raise ValueError(f"invalid token counter {key}: {value!r}")
        values[key] = int(value)
    values["fresh_input_tokens"] = max(
        0, values["input_tokens"] - values["cached_input_tokens"]
    )
    return {key: values[key] for key in USAGE_KEYS}


def usage_delta(current: dict[str, int], previous: dict[str, int] | None) -> dict[str, int]:
    if previous is None:
        return dict(current)
    delta = {
        key: current[key] - previous[key]
        for key in RAW_USAGE_KEYS
    }
    delta["fresh_input_tokens"] = max(
        0, delta["input_tokens"] - delta["cached_input_tokens"]
    )
    return {key: delta[key] for key in USAGE_KEYS}


def usage_went_backwards(current: dict[str, int], previous: dict[str, int] | None) -> bool:
    return previous is not None and any(
        current[key] < previous[key] for key in RAW_USAGE_KEYS
    )


def add_usage(target: dict[str, int], delta: dict[str, int]) -> None:
    for key in USAGE_KEYS:
        target[key] += max(0, int(delta.get(key, 0)))


def sha256_bytes(raw: bytes) -> str:
    return "sha256:" + hashlib.sha256(raw).hexdigest()


def sha256_text(text: str) -> str:
    return sha256_bytes(text.encode("utf-8"))


def extract_response_user_text(payload: dict) -> str | None:
    if payload.get("type") != "message" or payload.get("role") != "user":
        return None
    parts = []
    for item in payload.get("content") or []:
        if isinstance(item, dict) and item.get("type") in {"input_text", "text"}:
            text = item.get("text")
            if isinstance(text, str) and text.strip():
                parts.append(text.strip())
    return "\n\n".join(parts) if parts else None


def iso_duration_seconds(start: str | None, end: str | None) -> float | None:
    if not start or not end:
        return None
    try:
        start_dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
        end_dt = datetime.fromisoformat(end.replace("Z", "+00:00"))
    except ValueError:
        return None
    value = (end_dt - start_dt).total_seconds()
    return round(value, 3) if value >= 0 else None


def analyze_session(session_path: Path) -> dict:
    raw_file = session_path.read_bytes()
    turns: list[dict] = []
    current: dict | None = None
    previous_cumulative: dict[str, int] | None = None
    current_model = "unknown"
    token_events = 0
    duplicate_events = 0
    reset_events = 0
    malformed_lines = 0
    explicit_boundaries_seen = False

    def create_turn(turn_id: str, timestamp: str | None) -> dict:
        return {
            "turn_number": len(turns) + 1,
            "turn_id": turn_id or "",
            "started_at": timestamp,
            "ended_at": None,
            "duration_seconds": None,
            "model": current_model,
            "message": "",
            "message_sha256": None,
            "usage": zero_usage(),
            "usage_updates": 0,
            "tool_call_count": 0,
            "turn_context_seen": False,
            "user_message_seen": False,
        }

    def finish_current(end_timestamp: str | None = None) -> None:
        nonlocal current
        if current is None:
            return
        if end_timestamp:
            current["ended_at"] = end_timestamp
        current["duration_seconds"] = iso_duration_seconds(
            current.get("started_at"), current.get("ended_at")
        )
        if current.get("message"):
            current["message_sha256"] = sha256_text(current["message"])
        current.pop("turn_context_seen", None)
        current.pop("user_message_seen", None)
        if current.get("message_sha256") is not None or current["usage_updates"] > 0:
            turns.append(current)
        current = None

    for raw_line in raw_file.splitlines():
        if not raw_line.strip():
            continue
        try:
            parsed = json.loads(raw_line)
        except json.JSONDecodeError:
            malformed_lines += 1
            continue

        timestamp = parsed.get("timestamp")
        top_type = parsed.get("type")
        payload = parsed.get("payload") or {}
        payload_type = payload.get("type")

        if top_type == "event_msg" and payload_type in START_EVENTS:
            explicit_boundaries_seen = True
            finish_current(timestamp)
            current = create_turn(payload.get("turn_id") or "", timestamp)
            continue

        if top_type == "event_msg" and payload_type in END_EVENTS:
            explicit_boundaries_seen = True
            if current and not current.get("turn_id"):
                current["turn_id"] = payload.get("turn_id") or ""
            finish_current(timestamp)
            continue

        if top_type == "turn_context":
            if payload.get("model"):
                current_model = str(payload["model"])
            if current is None:
                current = create_turn(payload.get("turn_id") or "", timestamp)
            current["turn_context_seen"] = True
            current["model"] = current_model
            if not current.get("turn_id"):
                current["turn_id"] = payload.get("turn_id") or ""
            continue

        if top_type == "event_msg" and payload_type == "user_message":
            message = payload.get("message")
            if not isinstance(message, str):
                message = ""
            if current is None:
                current = create_turn(payload.get("turn_id") or "", timestamp)
            elif (
                not explicit_boundaries_seen
                and current.get("user_message_seen")
            ):
                finish_current(timestamp)
                current = create_turn(payload.get("turn_id") or "", timestamp)
            current["message"] = message.strip()
            current["user_message_seen"] = True
            continue

        if top_type == "response_item":
            message = extract_response_user_text(payload)
            retained_source = (parsed.get("metadata") or {}).get("retained_source")
            retained_user_message = (
                isinstance(retained_source, dict)
                and ((retained_source.get("id") or {}).get("role") == "user")
            )
            if (
                message is not None
                and current is not None
                and current.get("turn_context_seen")
                and (
                    not current.get("user_message_seen")
                    or retained_user_message
                )
            ):
                current["message"] = message
                current["user_message_seen"] = True
                metadata = payload.get("internal_chat_message_metadata_passthrough") or {}
                if not current.get("turn_id"):
                    current["turn_id"] = metadata.get("turn_id") or ""
                continue

            if (
                current is not None
                and current.get("user_message_seen")
                and isinstance(payload_type, str)
                and (
                    payload_type.endswith("_tool_call")
                    or payload_type in {"custom_tool_call", "function_call", "mcp_call"}
                )
            ):
                current["tool_call_count"] += 1

        if top_type != "event_msg" or payload_type != "token_count":
            continue
        info = payload.get("info") or {}
        raw_total = info.get("total_token_usage")
        if not isinstance(raw_total, dict):
            continue
        token_events += 1
        cumulative = normalized_usage(raw_total)
        if previous_cumulative is not None and all(
            cumulative[key] == previous_cumulative[key] for key in RAW_USAGE_KEYS
        ):
            duplicate_events += 1
            continue
        if usage_went_backwards(cumulative, previous_cumulative):
            reset_events += 1
            delta = normalized_usage(info.get("last_token_usage") or {})
        else:
            delta = usage_delta(cumulative, previous_cumulative)
        previous_cumulative = cumulative
        if current is None or not current.get("user_message_seen"):
            continue
        add_usage(current["usage"], delta)
        current["usage_updates"] += 1
        current["ended_at"] = timestamp or current.get("ended_at")

    finish_current()
    for turn in turns:
        turn["total_consistency"] = (
            turn["usage"]["total_tokens"]
            == turn["usage"]["input_tokens"] + turn["usage"]["output_tokens"]
        )

    return {
        "session": {
            "file_name": session_path.name,
            "sha256": sha256_bytes(raw_file),
        },
        "turns": turns,
        "diagnostics": {
            "token_events": token_events,
            "duplicate_token_events": duplicate_events,
            "counter_reset_events": reset_events,
            "malformed_lines": malformed_lines,
            "explicit_boundaries_seen": explicit_boundaries_seen,
        },
    }


def public_turn(turn: dict, include_preview: bool = False) -> dict:
    result = {
        key: turn.get(key)
        for key in (
            "turn_number",
            "turn_id",
            "started_at",
            "ended_at",
            "duration_seconds",
            "model",
            "message_sha256",
            "usage",
            "usage_updates",
            "tool_call_count",
            "total_consistency",
        )
    }
    if include_preview:
        compact = " ".join((turn.get("message") or "").split())
        result["message_preview"] = compact[:117] + "..." if len(compact) > 120 else compact
    return result


def find_selected_turn(turns: list[dict], selector: dict, field: str) -> dict:
    has_id = isinstance(selector.get("turn_id"), str) and bool(selector["turn_id"].strip())
    has_number = isinstance(selector.get("turn_number"), int) and not isinstance(selector.get("turn_number"), bool)
    if has_id == has_number:
        raise ValueError(f"{field} must contain exactly one of turn_id or turn_number")
    if has_id:
        matches = [turn for turn in turns if turn.get("turn_id") == selector["turn_id"]]
    else:
        matches = [turn for turn in turns if turn.get("turn_number") == selector["turn_number"]]
    if len(matches) != 1:
        raise ValueError(f"{field} resolved {len(matches)} turns")
    return matches[0]


def require_terms(value: object, field: str) -> list[str]:
    if not isinstance(value, list) or not value:
        raise ValueError(f"{field} must be a non-empty array")
    terms = []
    for index, item in enumerate(value):
        if not isinstance(item, str) or not item.strip():
            raise ValueError(f"{field}[{index}] must be a non-empty string")
        terms.append(item.strip())
    return terms


def message_has_terms(turn: dict, terms: list[str]) -> bool:
    message = (turn.get("message") or "").casefold()
    return all(term.casefold() in message for term in terms)


def load_run_artifact(selection: dict, selection_path: Path, uc_id: str, run_id: str) -> None:
    artifact_value = selection.get("run_artifact")
    if not isinstance(artifact_value, str) or not artifact_value.strip():
        raise ValueError("selection.run_artifact must be a non-empty canonical run JSON path")
    artifact_path = Path(artifact_value).expanduser()
    if not artifact_path.is_absolute():
        artifact_path = selection_path.parent / artifact_path
    try:
        artifact = json.loads(artifact_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"selection.run_artifact cannot be read: {exc}") from exc
    if artifact.get("uc_id") != uc_id or artifact.get("run_id") != run_id:
        raise ValueError("selection UC/run does not match selection.run_artifact")


def validate_workflow_evidence(
    selection: dict, resolved_sessions: list[dict]
) -> None:
    evidence = selection.get("workflow_evidence")
    if not isinstance(evidence, dict):
        raise ValueError("selection.workflow_evidence must be an object")
    start = evidence.get("start")
    terminal = evidence.get("terminal")
    if not isinstance(start, dict) or not isinstance(terminal, dict):
        raise ValueError("selection.workflow_evidence requires start and terminal objects")

    def resolve_anchor(anchor: dict, field: str) -> tuple[int, dict, dict]:
        session_index = anchor.get("session_index")
        if not isinstance(session_index, int) or isinstance(session_index, bool):
            raise ValueError(f"{field}.session_index must be an integer")
        if session_index < 0 or session_index >= len(resolved_sessions):
            raise ValueError(f"{field}.session_index is out of range")
        selector = {key: anchor[key] for key in ("turn_id", "turn_number") if key in anchor}
        turn = find_selected_turn(resolved_sessions[session_index]["analyzed"]["turns"], selector, field)
        if turn["turn_number"] not in resolved_sessions[session_index]["selected_numbers"]:
            raise ValueError(f"{field} must identify a selected turn")
        return session_index, turn, selector

    start_session, start_turn, _ = resolve_anchor(start, "selection.workflow_evidence.start")
    terminal_session, terminal_turn, _ = resolve_anchor(terminal, "selection.workflow_evidence.terminal")
    start_terms = require_terms(start.get("required_terms"), "selection.workflow_evidence.start.required_terms")
    terminal_terms = require_terms(terminal.get("required_terms"), "selection.workflow_evidence.terminal.required_terms")
    if not message_has_terms(start_turn, start_terms):
        raise ValueError("selection.workflow_evidence.start.required_terms do not match the selected start message")
    if not message_has_terms(terminal_turn, terminal_terms):
        raise ValueError("selection.workflow_evidence.terminal.required_terms do not match the selected terminal message")

    if start_session != 0 or start_turn["turn_number"] != min(resolved_sessions[0]["selected_numbers"]):
        raise ValueError("workflow start must be the first selected turn")
    if terminal_session != len(resolved_sessions) - 1 or terminal_turn["turn_number"] != max(resolved_sessions[-1]["selected_numbers"]):
        raise ValueError("workflow terminal must be the last selected turn")

    markers = require_terms(evidence.get("required_markers"), "selection.workflow_evidence.required_markers")
    selected_turns = [
        turn
        for session in resolved_sessions
        for turn in session["selected_turns"]
    ]
    missing = [term for term in markers if not any(message_has_terms(turn, [term]) for turn in selected_turns)]
    if missing:
        raise ValueError(f"selection.workflow_evidence.required_markers missing from selected messages: {missing}")


def measure(selection_path: Path) -> dict:
    selection = json.loads(selection_path.read_text(encoding="utf-8"))
    uc_id = selection.get("uc_id")
    run_id = selection.get("run_id")
    if not isinstance(uc_id, str) or not uc_id.strip():
        raise ValueError("selection.uc_id must be non-empty")
    if not isinstance(run_id, str) or not run_id.strip():
        raise ValueError("selection.run_id must be non-empty")
    uc_id = uc_id.strip()
    run_id = run_id.strip()
    load_run_artifact(selection, selection_path, uc_id, run_id)
    sessions = selection.get("sessions")
    if not isinstance(sessions, list) or not sessions:
        raise ValueError("selection.sessions must be a non-empty array")

    selected_public = []
    excluded_public = []
    public_sessions = []
    seen = set()
    phase_totals: dict[str, dict] = defaultdict(
        lambda: {**zero_usage(), "turn_count": 0, "tool_call_count": 0}
    )
    totals = {**zero_usage(), "turn_count": 0, "tool_call_count": 0}
    resolved_sessions = []

    for session_index, session_selection in enumerate(sessions):
        path_value = session_selection.get("path")
        if not isinstance(path_value, str) or not path_value.strip():
            raise ValueError(f"sessions[{session_index}].path must be non-empty")
        session_path = Path(path_value).expanduser().resolve()
        analyzed = analyze_session(session_path)
        public_sessions.append({
            **analyzed["session"],
            "diagnostics": analyzed["diagnostics"],
        })
        selectors = session_selection.get("turns")
        if not isinstance(selectors, list) or not selectors:
            raise ValueError(f"sessions[{session_index}].turns must be non-empty")

        resolved_selections = []
        for turn_index, selector in enumerate(selectors):
            field = f"sessions[{session_index}].turns[{turn_index}]"
            if not isinstance(selector, dict):
                raise ValueError(f"{field} must be an object")
            phase = selector.get("phase")
            if phase not in ALLOWED_PHASES:
                raise ValueError(f"{field}.phase is invalid")
            turn = find_selected_turn(analyzed["turns"], selector, field)
            resolved_selections.append((selector, turn, field))

        exclusions = session_selection.get("excluded_turns", [])
        if not isinstance(exclusions, list):
            raise ValueError(f"sessions[{session_index}].excluded_turns must be an array")
        resolved_exclusions = []
        for exclusion_index, exclusion in enumerate(exclusions):
            field = f"sessions[{session_index}].excluded_turns[{exclusion_index}]"
            if not isinstance(exclusion, dict):
                raise ValueError(f"{field} must be an object")
            turn = find_selected_turn(analyzed["turns"], exclusion, field)
            reason = exclusion.get("reason")
            if not isinstance(reason, str) or not reason.strip():
                raise ValueError(f"{field}.reason must be non-empty")
            resolved_exclusions.append((exclusion, turn, field))

        selected_numbers = {turn["turn_number"] for _, turn, _ in resolved_selections}
        excluded_numbers = {turn["turn_number"] for _, turn, _ in resolved_exclusions}
        if selected_numbers & excluded_numbers:
            raise ValueError(f"sessions[{session_index}] selects and excludes the same turn")
        if len(selected_numbers) != len(resolved_selections):
            raise ValueError(f"sessions[{session_index}] contains duplicate selected turns")
        if len(excluded_numbers) != len(resolved_exclusions):
            raise ValueError(f"sessions[{session_index}] contains duplicate excluded turns")
        lower = min(selected_numbers)
        upper = max(selected_numbers)
        expected_bounded = set(range(lower, upper + 1))
        unexplained = expected_bounded - selected_numbers - excluded_numbers
        if unexplained:
            raise ValueError(
                f"sessions[{session_index}] omits bounded turns without exclusions: {sorted(unexplained)}"
            )
        outside = excluded_numbers - expected_bounded
        if outside:
            raise ValueError(
                f"sessions[{session_index}] excludes turns outside the selected bounds: {sorted(outside)}"
            )

        resolved_sessions.append({
            "analyzed": analyzed,
            "selected_numbers": selected_numbers,
            "selected_turns": [turn for _, turn, _ in resolved_selections],
        })

        for selector, turn, field in resolved_selections:
            phase = selector["phase"]
            identity = (analyzed["session"]["sha256"], turn.get("turn_number"))
            if identity in seen:
                raise ValueError(f"duplicate selected turn at {field}")
            seen.add(identity)
            if turn.get("usage_updates", 0) < 1:
                raise ValueError(f"{field} has no token telemetry")
            if not turn.get("total_consistency"):
                raise ValueError(f"{field} total_tokens does not equal input_tokens + output_tokens")

            record = public_turn(turn)
            record["session_file_name"] = analyzed["session"]["file_name"]
            record["session_sha256"] = analyzed["session"]["sha256"]
            record["phase"] = phase
            if isinstance(selector.get("label"), str) and selector["label"].strip():
                record["label"] = selector["label"].strip()
            selected_public.append(record)
            add_usage(totals, turn["usage"])
            add_usage(phase_totals[phase], turn["usage"])
            totals["turn_count"] += 1
            totals["tool_call_count"] += turn["tool_call_count"]
            phase_totals[phase]["turn_count"] += 1
            phase_totals[phase]["tool_call_count"] += turn["tool_call_count"]

        for exclusion, turn, _ in resolved_exclusions:
            excluded_public.append({
                "session_file_name": analyzed["session"]["file_name"],
                "session_sha256": analyzed["session"]["sha256"],
                "turn_number": turn.get("turn_number"),
                "turn_id": turn.get("turn_id"),
                "message_sha256": turn.get("message_sha256"),
                "reason": exclusion["reason"].strip(),
            })

    validate_workflow_evidence(selection, resolved_sessions)

    script_raw = Path(__file__).read_bytes()
    selection_evidence = {
        "sessions": public_sessions,
        "turns": selected_public,
        "excluded_turns": excluded_public,
    }
    selection_evidence_sha256 = sha256_text(
        json.dumps(selection_evidence, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    )
    return {
        "schema_version": 2,
        "method": "codex_session_cumulative_delta_by_selected_user_turn",
        "provenance_class": "observed_post_run",
        "measured_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "uc_id": uc_id,
        "run_id": run_id,
        "scope_label": selection.get("scope_label", "end_to_end_uc_workflow"),
        "extractor": {
            "path": ".codex/skills/measure-uc-workflow-tokens/scripts/measure_uc_tokens.py",
            "sha256": sha256_bytes(script_raw),
        },
        "selection_evidence_sha256": selection_evidence_sha256,
        "sessions": public_sessions,
        "turns": selected_public,
        "excluded_turns": excluded_public,
        "phase_breakdown": dict(sorted(phase_totals.items())),
        "totals": totals,
    }


def write_json(value: dict, output: Path | None) -> None:
    rendered = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    if output is None:
        sys.stdout.write(rendered)
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(rendered, encoding="utf-8")
    print(output)


def main() -> None:
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command", required=True)

    list_parser = subparsers.add_parser("list", help="List turns in one explicit Codex session")
    list_parser.add_argument("--session", type=Path, required=True)
    list_parser.add_argument("--output", type=Path)

    measure_parser = subparsers.add_parser("measure", help="Measure selected UC workflow turns")
    measure_parser.add_argument("--selection", type=Path, required=True)
    measure_parser.add_argument("--output", type=Path)

    args = parser.parse_args()
    if args.command == "list":
        analyzed = analyze_session(args.session.expanduser().resolve())
        value = {
            "session": analyzed["session"],
            "turns": [public_turn(turn, include_preview=True) for turn in analyzed["turns"]],
            "diagnostics": analyzed["diagnostics"],
        }
        write_json(value, args.output)
    else:
        write_json(measure(args.selection), args.output)


if __name__ == "__main__":
    try:
        main()
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"token measurement error: {exc}")
