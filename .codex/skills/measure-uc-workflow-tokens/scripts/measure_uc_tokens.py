#!/usr/bin/env python3
"""Extract auditable per-turn and end-to-end UC token usage from Codex JSONL."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import tempfile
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

ALLOWED_ZERO_TOKEN_GAP_KINDS = {"usage_limit"}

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


def validate_zero_token_gap(turn: dict, field: str) -> None:
    """Validate an interrupted, non-billable user task retained as a raw gap."""
    if turn.get("gap_kind") not in ALLOWED_ZERO_TOKEN_GAP_KINDS:
        raise ValueError(f"{field}.gap_kind is invalid")
    if (
        turn.get("turn_kind") != "user"
        or not turn.get("message_sha256")
        or turn.get("completed") is not False
        or turn.get("usage_updates") != 0
        or turn.get("tool_call_count") != 0
        or turn.get("usage") != zero_usage()
        or turn.get("telemetry_errors")
    ):
        raise ValueError(
            f"{field} must be an incomplete user task with zero token updates, zero tool calls and no telemetry errors"
        )


def normalized_usage(raw: dict | None) -> dict[str, int]:
    if not isinstance(raw, dict) or any(key not in raw for key in ("input_tokens", "output_tokens", "total_tokens")):
        raise ValueError("token telemetry requires input_tokens, output_tokens and total_tokens")
    values = {}
    for key in RAW_USAGE_KEYS:
        value = raw.get(key, 0)
        if type(value) is not int or value < 0:
            raise ValueError(f"invalid token counter {key}: {value!r}")
        values[key] = value
    if values["total_tokens"] != values["input_tokens"] + values["output_tokens"]:
        raise ValueError("total_tokens must equal input_tokens + output_tokens")
    if values["cached_input_tokens"] > values["input_tokens"] or values["reasoning_output_tokens"] > values["output_tokens"]:
        raise ValueError("cached/reasoning tokens must remain subsets of input/output")
    values["fresh_input_tokens"] = values["input_tokens"] - values["cached_input_tokens"]
    return {key: values[key] for key in USAGE_KEYS}


def usage_delta(current: dict[str, int], previous: dict[str, int] | None) -> dict[str, int]:
    if previous is None:
        return dict(current)
    delta = {
        key: current[key] - previous[key]
        for key in RAW_USAGE_KEYS
    }
    return normalized_usage(delta)


def usage_went_backwards(current: dict[str, int], previous: dict[str, int] | None) -> bool:
    return previous is not None and any(
        current[key] < previous[key] for key in RAW_USAGE_KEYS
    )


def add_usage(target: dict[str, int], delta: dict[str, int]) -> None:
    validated = normalized_usage(delta)
    for key in USAGE_KEYS:
        target[key] += validated[key]


def sha256_bytes(raw: bytes) -> str:
    return "sha256:" + hashlib.sha256(raw).hexdigest()


def sha256_text(text: str) -> str:
    return sha256_bytes(text.encode("utf-8"))


def evidence_hash(value: dict) -> str:
    return sha256_text(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")))


def timestamp(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise ValueError("workflow timestamps must include a timezone")
    return parsed


def run_binding(run: dict) -> dict:
    return {"source_revision": run["security"]["source_revision"], "finalized_at": run.get("finalized_at")}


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


def analyze_session(session_path: Path, raw_file: bytes | None = None) -> dict:
    raw_file = session_path.read_bytes() if raw_file is None else raw_file
    turns: list[dict] = []
    current: dict | None = None
    previous_cumulative: dict[str, int] | None = None
    current_model = "unknown"
    token_events = 0
    duplicate_events = 0
    reset_events = 0
    malformed_lines = 0
    invalid_usage_events = 0
    unassigned_usage_events = 0
    explicit_boundaries_seen = False
    last_finished_turn_id: str | None = None

    def create_turn(turn_id: str, timestamp: str | None) -> dict:
        return {
            "turn_number": len(turns) + 1,
            "turn_id": turn_id or "",
            "started_at": timestamp,
            "ended_at": None,
            "duration_seconds": None,
            "model": current_model,
            "message": "",
            "assistant_message": "",
            "message_sha256": None,
            "turn_kind": "continuation",
            "predecessor_turn_id": last_finished_turn_id,
            "usage": zero_usage(),
            "usage_updates": 0,
            "tool_call_count": 0,
            "turn_context_seen": False,
            "user_message_seen": False,
            "completed": False,
            "telemetry_errors": [],
            "end_byte": None,
        }

    def finish_current(end_timestamp: str | None = None) -> None:
        nonlocal current, last_finished_turn_id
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
        if current.get("turn_id"):
            last_finished_turn_id = current["turn_id"]
        current = None

    byte_offset = 0
    for raw_line in raw_file.splitlines(keepends=True):
        byte_offset += len(raw_line)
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
            if current:
                current["completed"] = payload_type not in {"turn_aborted", "task_aborted"}
                current["end_byte"] = byte_offset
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
            current["turn_kind"] = "user"
            current["predecessor_turn_id"] = None
            continue

        if top_type == "response_item":
            if current is not None and (current.get("user_message_seen") or current.get("turn_context_seen")) and payload.get("type") == "message" and payload.get("role") == "assistant":
                current["assistant_message"] += "\n" + "\n".join(
                    item["text"] for item in payload.get("content", [])
                    if isinstance(item, dict) and isinstance(item.get("text"), str)
                )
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
                current["turn_kind"] = "user"
                current["predecessor_turn_id"] = None
                metadata = payload.get("internal_chat_message_metadata_passthrough") or {}
                if not current.get("turn_id"):
                    current["turn_id"] = metadata.get("turn_id") or ""
                continue

            if (
                current is not None
                and (current.get("user_message_seen") or current.get("turn_context_seen"))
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
            invalid_usage_events += 1
            if current:
                current["telemetry_errors"].append("missing cumulative token telemetry")
            continue
        token_events += 1
        try:
            cumulative = normalized_usage(raw_total)
        except ValueError as exc:
            invalid_usage_events += 1
            if current:
                current["telemetry_errors"].append(str(exc))
            continue
        if previous_cumulative is not None and all(
            cumulative[key] == previous_cumulative[key] for key in RAW_USAGE_KEYS
        ):
            duplicate_events += 1
            continue
        if usage_went_backwards(cumulative, previous_cumulative):
            reset_events += 1
            if current:
                current["telemetry_errors"].append("cumulative token counter decreased; exact delta unavailable")
            previous_cumulative = cumulative
            continue
        if previous_cumulative is None and cumulative != normalized_usage(info.get("last_token_usage")):
            invalid_usage_events += 1
            if current:
                current["telemetry_errors"].append("first cumulative counter has no proven zero baseline")
            previous_cumulative = cumulative
            continue
        try:
            delta = usage_delta(cumulative, previous_cumulative)
        except ValueError as exc:
            invalid_usage_events += 1
            if current:
                current["telemetry_errors"].append(str(exc))
            previous_cumulative = cumulative
            continue
        previous_cumulative = cumulative
        if current is None or (
            not current.get("user_message_seen")
            and not current.get("turn_context_seen")
        ):
            unassigned_usage_events += 1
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
            "invalid_usage_events": invalid_usage_events,
            "unassigned_usage_events": unassigned_usage_events,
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
            "turn_kind",
            "predecessor_turn_id",
            "usage",
            "usage_updates",
            "tool_call_count",
            "total_consistency",
            "completed",
            "telemetry_errors",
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


def load_run_artifact(selection: dict, selection_path: Path, uc_id: str, run_id: str) -> tuple[Path, dict]:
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
    if artifact.get("run_status") != "complete":
        raise ValueError("workflow measurement requires a finalized complete run")
    return artifact_path.resolve(), artifact


def validate_workflow_evidence(
    selection: dict, resolved_sessions: list[dict]
) -> dict:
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
    terminal_source = terminal.get("message_source", "user")
    if terminal_source not in {"user", "assistant"}:
        raise ValueError("terminal.message_source must be user or assistant")
    terminal_text = terminal_turn.get("message" if terminal_source == "user" else "assistant_message", "")
    if not all(term.casefold() in terminal_text.casefold() for term in terminal_terms):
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
    uc_id = selection["uc_id"]
    uc_number = str(int(uc_id.rsplit("-", 1)[-1]))
    # Accept the canonical three-digit UC ID and the two-digit shorthand used
    # in the immutable use-case boundary (for example, UC-002 and UC-02).
    padded_uc_number = uc_number.zfill(2)
    uc_markers = {
        uc_id.casefold(),
        selection["run_id"].casefold(),
        f"uc{uc_number}",
        f"uc-{uc_number}",
        f"uc{padded_uc_number}",
        f"uc-{padded_uc_number}",
    }
    if not any(re.search(r"(?<![a-z0-9])" + re.escape(marker) + r"(?![a-z0-9])", (turn.get("message") or "").casefold()) for marker in uc_markers for turn in selected_turns):
        raise ValueError("selected workflow needs an explicit UC/run-specific user marker")
    return {
        "start": {"session_index": start_session, "turn_id": start_turn["turn_id"], "required_terms": start_terms, "message_source": "user", "message_sha256": start_turn["message_sha256"]},
        "terminal": {"session_index": terminal_session, "turn_id": terminal_turn["turn_id"], "required_terms": terminal_terms, "message_source": terminal_source, "message_sha256": sha256_text(terminal_text)},
        "required_markers": markers,
    }


def validate_interval_coverage(run: dict, turns: list[dict], scope: str) -> None:
    logical_roots: dict[str, str] = {}
    logical_intervals: dict[str, tuple[datetime, datetime]] = {}
    for turn in sorted(turns, key=lambda item: timestamp(item["started_at"])):
        identity = turn["turn_id"]
        parent = turn.get("continuation_of")
        root = logical_roots.get(parent, identity) if turn.get("turn_kind") == "continuation" else identity
        logical_roots[identity] = root
        start, end = timestamp(turn["started_at"]), timestamp(turn["ended_at"])
        if root in logical_intervals:
            lower, upper = logical_intervals[root]
            logical_intervals[root] = (min(lower, start), max(upper, end))
        else:
            logical_intervals[root] = (start, end)
    intervals = sorted(logical_intervals.values())
    merged = []
    for start, end in intervals:
        if end < start:
            raise ValueError("selected turn end precedes start")
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(end, merged[-1][1]))
        else:
            merged.append((start, end))
    wall = run["timing_wall_clock"]
    required = [("initial generation", wall["initial_started_at"], wall["initial_ended_at"])]
    if scope == "end_to_end_uc_workflow":
        required.insert(0, ("prompt generation", wall["prompt_generation_started_at"], wall["prompt_generation_ended_at"]))
    for repair in run.get("repairs", []):
        timing = repair["timing_wall_clock"]
        required.append((repair["repair_id"], timing["started_at"], timing["ended_at"]))
    if run.get("finalized_at"):
        required.append(("finalization", run["finalized_at"], run["finalized_at"]))
    for label, start, end in required:
        start, end = timestamp(start), timestamp(end)
        if end < start or not any(lower <= start and upper >= end for lower, upper in merged):
            raise ValueError(f"selected turns do not cover recorded {label} interval")


def observation_evidence(observation: dict) -> dict:
    keys = ["sessions", "turns", "excluded_turns"]
    if observation["schema_version"] >= 3:
        keys += ["uc_id", "run_id", "scope_label", "workflow_evidence", "run_binding"]
    return {key: observation[key] for key in keys}


def validate_terminal_binding(run: dict, terminal: dict) -> None:
    if not run.get("finalized_at"):
        text = terminal.get("assistant_message", "")
        completion = re.search(r"\bcomplete(?:d)?\b|hoàn tất|hoàn thành", text, re.IGNORECASE)
        if not terminal.get("completed") or run["run_id"] not in text or not completion:
            raise ValueError("terminal must be a completed workflow turn reporting completion of the selected run")
        # The canonical run binds the source revision. A user-facing completion
        # response need not repeat its hash, and measurement must not backfill
        # finalized_at or extend the workflow just to manufacture an anchor.


def validate_workflow_turn(
    turn: dict,
    *,
    allow_initial_measurement_reference: bool = False,
    uc_id: str | None = None,
    run_id: str | None = None,
) -> None:
    message = turn.get("message") or ""
    if not re.search(r"\$measure-uc-workflow-tokens\b", message, re.IGNORECASE):
        return
    if not allow_initial_measurement_reference:
        raise ValueError("post-run token-measurement requests are outside the UC workflow")

    # Researchers may announce the required later measurement in the initial
    # run request. Permit that reference only on the selected workflow start,
    # and only when that same message independently identifies the UC run.
    if not re.search(r"\$run-secure-aidlc\b", message, re.IGNORECASE):
        raise ValueError("an initial measurement reference requires a run-secure-aidlc start marker")
    uc_number_match = re.search(r"(\d+)$", uc_id or "")
    uc_markers = {uc_id.casefold()} if uc_id else set()
    if uc_number_match:
        number = str(int(uc_number_match.group(1)))
        padded_number = number.zfill(2)
        uc_markers.update({f"uc{number}", f"uc-{number}", f"uc{padded_number}", f"uc-{padded_number}"})
    if run_id:
        uc_markers.add(run_id.casefold())
    message_lower = message.casefold()
    if not any(
        re.search(r"(?<![a-z0-9])" + re.escape(marker) + r"(?![a-z0-9])", message_lower)
        for marker in uc_markers
    ):
        raise ValueError("an initial measurement reference requires a UC/run marker in the start message")


def validate_observation(observation: dict, run: dict) -> None:
    """Validate retained evidence; raw-session replay is a separate verification."""
    version = observation.get("schema_version")
    if version not in {2, 3, 4}:
        raise ValueError("unsupported workflow observation schema")
    expected_method = (
        "codex_session_cumulative_delta_by_selected_workflow_turn"
        if version == 4
        else "codex_session_cumulative_delta_by_selected_user_turn"
    )
    if observation.get("method") != expected_method or observation.get("provenance_class") != "observed_post_run":
        raise ValueError("workflow observation must use observed cumulative telemetry")
    if evidence_hash(observation_evidence(observation)) != observation.get("selection_evidence_sha256"):
        raise ValueError("workflow selection evidence checksum mismatch; remeasure from raw telemetry")
    sessions = {(s["file_name"], s["sha256"]): s for s in observation["sessions"]}
    if len(sessions) != len(observation["sessions"]):
        raise ValueError("duplicate workflow sessions")
    totals = {**zero_usage(), "turn_count": 0, "tool_call_count": 0}
    phases = defaultdict(lambda: {**zero_usage(), "turn_count": 0, "tool_call_count": 0})
    seen = set()
    zero_token_gaps = {}
    for index, gap in enumerate(observation["excluded_turns"]):
        if gap.get("gap_kind") is None:
            continue
        validate_zero_token_gap(gap, f"excluded_turns[{index}]")
        identity = (gap["session_file_name"], gap["session_sha256"], gap.get("turn_id"))
        if not identity[2] or identity in zero_token_gaps:
            raise ValueError("zero-token workflow gaps require unique turn IDs")
        zero_token_gaps[identity] = gap
    turns = observation["turns"]
    if not turns:
        raise ValueError("workflow observation has no turns")
    for turn in turns:
        identity = (turn["session_file_name"], turn["session_sha256"])
        if identity not in sessions or not turn.get("turn_id") or turn["turn_id"] in seen:
            raise ValueError("missing session, missing turn ID or duplicate selected turn")
        seen.add(turn["turn_id"])
        if version == 4:
            turn_kind = turn.get("turn_kind")
            if turn_kind not in {"user", "continuation"}:
                raise ValueError("schema-4 turns require user or continuation turn_kind")
            if turn_kind == "continuation":
                parent = turn.get("continuation_of")
                gap = zero_token_gaps.get(
                    (turn["session_file_name"], turn["session_sha256"], parent)
                )
                selected_parent = parent in seen
                excluded_zero_token_parent = (
                    gap is not None
                    and gap.get("turn_number") == turn.get("turn_number") - 1
                )
                if (
                    not parent
                    or parent != turn.get("predecessor_turn_id")
                    or not (selected_parent or excluded_zero_token_parent)
                ):
                    raise ValueError(
                        "continuation turn must bind to its selected predecessor or an immediately preceding verified zero-token usage-limit gap"
                    )
                if turn.get("message_sha256") is not None:
                    raise ValueError("continuation turn cannot contain a synthetic user-message hash")
            elif turn.get("continuation_of") is not None or not turn.get("message_sha256"):
                raise ValueError("user turn requires a message hash and cannot declare continuation_of")
        if turn["phase"] not in ALLOWED_PHASES or type(turn.get("usage_updates")) is not int or turn["usage_updates"] < 1:
            raise ValueError("invalid workflow phase or absent token telemetry")
        if version >= 3 and (turn.get("completed") is not True or turn.get("telemetry_errors")):
            raise ValueError("selected turn has incomplete or invalid telemetry")
        count = turn.get("tool_call_count")
        if type(count) is not int or count < 0:
            raise ValueError("tool call count must be a non-negative integer")
        if turn["usage"].get("fresh_input_tokens") != turn["usage"]["input_tokens"] - turn["usage"].get("cached_input_tokens", 0):
            raise ValueError("fresh input token count mismatch")
        for container in (totals, phases[turn["phase"]]):
            add_usage(container, turn["usage"])
            container["turn_count"] += 1
            container["tool_call_count"] += count
    if totals != observation.get("totals") or dict(phases) != observation.get("phase_breakdown"):
        raise ValueError("workflow totals/phase breakdown do not match selected turns")
    for container in [observation["totals"], *observation["phase_breakdown"].values()]:
        if any(type(container.get(key)) is not int or container[key] < 0 for key in (*USAGE_KEYS, "turn_count", "tool_call_count")):
            raise ValueError("workflow aggregate counters must be non-negative integers")
    if any((t["session_file_name"], t["session_sha256"]) not in sessions for t in observation["excluded_turns"]):
        raise ValueError("workflow exclusion references an unknown session")
    for identity in sessions:
        selected_numbers = {t["turn_number"] for t in turns if (t["session_file_name"], t["session_sha256"]) == identity}
        if not selected_numbers:
            raise ValueError("workflow session has no selected turns")
        excluded_rows = [t for t in observation["excluded_turns"] if (t["session_file_name"], t["session_sha256"]) == identity]
        excluded_numbers = {t["turn_number"] for t in excluded_rows}
        if len(excluded_numbers) != len(excluded_rows) or selected_numbers & excluded_numbers or any(not t.get("reason", "").strip() for t in excluded_rows):
            raise ValueError("invalid or duplicate workflow exclusion")
        if selected_numbers | excluded_numbers != set(range(min(selected_numbers), max(selected_numbers) + 1)):
            raise ValueError("workflow selection has unexplained gaps or out-of-bounds exclusions")
    token_fields = {"workflow_input": "input_tokens", "workflow_output": "output_tokens", "workflow_total": "total_tokens", "workflow_tool_calls": "tool_call_count"}
    for field, key in token_fields.items():
        if field in run.get("tokens", {}) and (type(run["tokens"][field]) is not int or run["tokens"][field] != totals[key]):
            raise ValueError(f"tokens.{field} must equal workflow observation totals")
    if version >= 3:
        if observation["uc_id"] != run["uc_id"] or observation["run_id"] != run["run_id"]:
            raise ValueError("workflow observation UC/run mismatch")
        if observation["run_binding"] != run_binding(run):
            raise ValueError("workflow run binding differs from finalized source/time")
        validate_interval_coverage(run, turns, observation["scope_label"])
        for session in sessions.values():
            if any(session["diagnostics"].get(key, 0) for key in ("malformed_lines", "counter_reset_events", "invalid_usage_events", "unassigned_usage_events")):
                raise ValueError("workflow telemetry diagnostics contain gaps")


def measure(selection_path: Path) -> dict:
    selection = json.loads(selection_path.read_text(encoding="utf-8"))
    return measure_selection(selection, selection_path)


def measure_selection(selection: dict, selection_path: Path) -> dict:
    uc_id = selection.get("uc_id")
    run_id = selection.get("run_id")
    if not isinstance(uc_id, str) or not uc_id.strip():
        raise ValueError("selection.uc_id must be non-empty")
    if not isinstance(run_id, str) or not run_id.strip():
        raise ValueError("selection.run_id must be non-empty")
    uc_id = uc_id.strip()
    run_id = run_id.strip()
    _, run = load_run_artifact(selection, selection_path, uc_id, run_id)
    scope = selection.get("scope_label", "end_to_end_uc_workflow")
    if scope not in {"end_to_end_uc_workflow", "source_generation_to_finalization"}:
        raise ValueError("scope_label must identify the end-to-end or source-to-finalization workflow")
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
    seen_session_paths = set()
    previous_end = None
    start_anchor = (selection.get("workflow_evidence") or {}).get("start", {})
    start_session_index = start_anchor.get("session_index") if isinstance(start_anchor, dict) else None
    start_turn_id = start_anchor.get("turn_id") if isinstance(start_anchor, dict) else None
    start_turn_number = start_anchor.get("turn_number") if isinstance(start_anchor, dict) else None
    start_terms = start_anchor.get("required_terms", []) if isinstance(start_anchor, dict) else []
    has_run_start_marker = isinstance(start_terms, list) and any(
        isinstance(term, str) and term.casefold() == "$run-secure-aidlc"
        for term in start_terms
    )

    for session_index, session_selection in enumerate(sessions):
        path_value = session_selection.get("path")
        if not isinstance(path_value, str) or not path_value.strip():
            raise ValueError(f"sessions[{session_index}].path must be non-empty")
        session_path = Path(path_value).expanduser().resolve()
        if session_path in seen_session_paths:
            raise ValueError("select each session once; combine its turn selections")
        seen_session_paths.add(session_path)
        raw_session = session_path.read_bytes()
        analyzed = analyze_session(session_path, raw_session)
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
            if turn.get("turn_kind") == "continuation":
                continuation_of = selector.get("continuation_of")
                if not isinstance(continuation_of, str) or continuation_of != turn.get("predecessor_turn_id"):
                    raise ValueError(
                        f"{field}.continuation_of must match the raw predecessor turn ID"
                    )
            elif "continuation_of" in selector:
                raise ValueError(f"{field}.continuation_of is valid only for continuation turns")
            resolved_selections.append((selector, turn, field))

        resolved_selections.sort(key=lambda item: item[1]["turn_number"])
        terminal = resolved_selections[-1][1]
        if not terminal.get("completed") or not terminal.get("end_byte"):
            raise ValueError("selected terminal turn has not completed; measure in a later turn")
        # Freeze exactly the telemetry prefix needed for this selection. Appends
        # after this completed turn no longer invalidate the retained evidence.
        prefix = raw_session[:terminal["end_byte"]]
        bounded = analyze_session(session_path, prefix)
        for key in ("malformed_lines", "counter_reset_events", "invalid_usage_events", "unassigned_usage_events"):
            if bounded["diagnostics"][key]:
                raise ValueError(f"sessions[{session_index}] has {key}; exact measurement unavailable")
        analyzed["session"]["sha256"] = sha256_bytes(prefix)
        public_sessions.append({
            **analyzed["session"],
            "file_sha256_at_measurement": sha256_bytes(raw_session),
            "telemetry_prefix_bytes": len(prefix),
            "diagnostics": bounded["diagnostics"],
        })
        first = resolved_selections[0][1]
        if previous_end is not None and timestamp(first["started_at"]) < previous_end:
            raise ValueError("selected sessions must be chronological and non-overlapping")
        previous_end = timestamp(terminal["ended_at"])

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
            gap_kind = exclusion.get("gap_kind")
            if gap_kind is not None:
                validate_zero_token_gap({**turn, "gap_kind": gap_kind}, field)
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
            is_workflow_start = (
                session_index == start_session_index
                and (
                    (start_turn_id is not None and turn.get("turn_id") == start_turn_id)
                    or (start_turn_number is not None and turn.get("turn_number") == start_turn_number)
                )
            )
            validate_workflow_turn(
                turn,
                allow_initial_measurement_reference=is_workflow_start and has_run_start_marker,
                uc_id=uc_id,
                run_id=run_id,
            )
            phase = selector["phase"]
            identity = turn.get("turn_id")
            if not identity or not turn.get("completed") or turn.get("telemetry_errors"):
                raise ValueError(f"{field} needs a completed turn ID and exact telemetry")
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
            record["continuation_of"] = selector.get("continuation_of")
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
            public_exclusion = {
                "session_file_name": analyzed["session"]["file_name"],
                "session_sha256": analyzed["session"]["sha256"],
                "turn_number": turn.get("turn_number"),
                "turn_id": turn.get("turn_id"),
                "message_sha256": turn.get("message_sha256"),
                "reason": exclusion["reason"].strip(),
            }
            if exclusion.get("gap_kind") is not None:
                public_exclusion.update({
                    "gap_kind": exclusion["gap_kind"],
                    "turn_kind": turn.get("turn_kind"),
                    "completed": turn.get("completed"),
                    "usage_updates": turn.get("usage_updates"),
                    "tool_call_count": turn.get("tool_call_count"),
                    "usage": turn.get("usage"),
                    "telemetry_errors": turn.get("telemetry_errors"),
                })
            excluded_public.append(public_exclusion)

    workflow_evidence = validate_workflow_evidence(selection, resolved_sessions)
    # Preserve a missing historical finalized_at instead of backfilling it.
    validate_terminal_binding(run, resolved_sessions[-1]["selected_turns"][-1])
    validate_interval_coverage(run, selected_public, scope)

    script_raw = Path(__file__).read_bytes()
    result = {
        "schema_version": 4,
        "method": "codex_session_cumulative_delta_by_selected_workflow_turn",
        "provenance_class": "observed_post_run",
        "measured_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "uc_id": uc_id,
        "run_id": run_id,
        "scope_label": scope,
        "workflow_evidence": workflow_evidence,
        "run_binding": run_binding(run),
        "extractor": {
            "path": ".codex/skills/measure-uc-workflow-tokens/scripts/measure_uc_tokens.py",
            "sha256": sha256_bytes(script_raw),
        },
        "sessions": public_sessions,
        "turns": selected_public,
        "excluded_turns": excluded_public,
        "phase_breakdown": dict(sorted(phase_totals.items())),
        "totals": totals,
    }
    result["selection_evidence_sha256"] = evidence_hash(observation_evidence(result))
    # Validate the new result independently of a previous observation in the run.
    validation_run = {**run, "tokens": {}}
    validate_observation(result, validation_run)
    return result


def write_json(value: dict, output: Path | None) -> None:
    rendered = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    if output is None:
        sys.stdout.write(rendered)
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary_name = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as handle:
            temporary_name = handle.name
            handle.write(rendered)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temporary_name, output)
    finally:
        if temporary_name and Path(temporary_name).exists():
            Path(temporary_name).unlink()
    print(output)


def persist_measurement(selection_path: Path, result: dict) -> None:
    selection = json.loads(selection_path.read_text(encoding="utf-8"))
    path, run = load_run_artifact(selection, selection_path, result["uc_id"], result["run_id"])
    if result["run_binding"] != run_binding(run):
        raise ValueError("run changed during measurement")
    existing = run.get("tokens", {}).get("workflow_observation")
    if existing is not None:
        raise ValueError("historical observation is read-only; export a new measurement for researcher review")
    tokens = run.setdefault("tokens", {})
    tokens["workflow_observation"] = result
    tokens.pop("workflow_unavailable_reason", None)
    for field, key in (("workflow_input", "input_tokens"), ("workflow_output", "output_tokens"), ("workflow_total", "total_tokens"), ("workflow_tool_calls", "tool_call_count")):
        tokens[field] = result["totals"][key]
    validate_observation(result, run)
    write_json(run, path)
    saved = json.loads(path.read_text(encoding="utf-8"))
    validate_observation(saved["tokens"]["workflow_observation"], saved)


def verify_run(path: Path, session_root: Path | None) -> dict:
    run = json.loads(path.read_text(encoding="utf-8"))
    observation = run.get("tokens", {}).get("workflow_observation")
    if not isinstance(observation, dict):
        raise ValueError("run has no workflow observation; token usage is unavailable")
    validate_observation(observation, run)
    replayed = 0
    if session_root is not None:
        available = defaultdict(list)
        for session_path in session_root.rglob("*.jsonl"):
            available[session_path.name].append(session_path)
        resolved = []
        for session in observation["sessions"]:
            matches = available[session["file_name"]]
            if len(matches) != 1:
                raise ValueError(f"raw session {session['file_name']} resolves {len(matches)} files")
            raw = matches[0].read_bytes()
            if observation["schema_version"] >= 3:
                raw = raw[:session["telemetry_prefix_bytes"]]
                if sha256_bytes(raw) != session["sha256"]:
                    raise ValueError("raw telemetry prefix checksum mismatch")
            analyzed = analyze_session(matches[0], raw)
            selected = [t for t in observation["turns"] if t["session_file_name"] == session["file_name"]]
            actual_turns = []
            for stored in selected:
                actual = find_selected_turn(analyzed["turns"], {"turn_id": stored["turn_id"]}, "retained turn")
                start_anchor = observation.get("workflow_evidence", {}).get("start", {})
                start_terms = start_anchor.get("required_terms", []) if isinstance(start_anchor, dict) else []
                is_start = (
                    isinstance(start_anchor, dict)
                    and start_anchor.get("session_index") == observation["sessions"].index(session)
                    and start_anchor.get("turn_id") == stored["turn_id"]
                )
                allow_initial_measurement_reference = (
                    is_start
                    and isinstance(start_terms, list)
                    and any(isinstance(term, str) and term.casefold() == "$run-secure-aidlc" for term in start_terms)
                )
                validate_workflow_turn(
                    actual,
                    allow_initial_measurement_reference=allow_initial_measurement_reference,
                    uc_id=observation.get("uc_id"),
                    run_id=observation.get("run_id"),
                )
                public = public_turn(actual)
                for key, value in public.items():
                    if key in stored and stored[key] != value:
                        raise ValueError(f"retained turn {stored['turn_number']} differs from raw telemetry: {key}")
                actual_turns.append(actual)
                replayed += 1
            retained_gaps = [
                gap for gap in observation["excluded_turns"]
                if gap["session_file_name"] == session["file_name"]
                and gap.get("gap_kind") is not None
            ]
            for stored_gap in retained_gaps:
                actual_gap = find_selected_turn(
                    analyzed["turns"], {"turn_id": stored_gap["turn_id"]}, "retained zero-token gap"
                )
                validate_zero_token_gap(
                    {**actual_gap, "gap_kind": stored_gap["gap_kind"]},
                    "retained zero-token gap",
                )
                for key in (
                    "turn_number", "turn_id", "message_sha256", "turn_kind", "completed",
                    "usage_updates", "tool_call_count", "usage", "telemetry_errors",
                ):
                    if stored_gap.get(key) != actual_gap.get(key):
                        raise ValueError(f"retained zero-token gap differs from raw telemetry: {key}")
            resolved.append({"analyzed": analyzed, "selected_turns": actual_turns, "selected_numbers": {t["turn_number"] for t in actual_turns}})
        if observation["schema_version"] >= 3:
            public_evidence = validate_workflow_evidence(observation, resolved)
            if public_evidence != observation["workflow_evidence"]:
                raise ValueError("retained workflow anchors differ from raw messages")
            validate_terminal_binding(run, resolved[-1]["selected_turns"][-1])
    return {
        "uc_id": run["uc_id"], "run_id": run["run_id"],
        "schema_version": observation["schema_version"],
        "integrity": "passed", "raw_turns_replayed": replayed,
        "raw_telemetry": "passed" if session_root is not None else "not_checked",
        "scope_evidence": "validated" if observation["schema_version"] >= 3 else "legacy_not_retained",
        "workflow_total": observation["totals"]["total_tokens"],
    }


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command", required=True)

    list_parser = subparsers.add_parser("list", help="List turns in one explicit Codex session")
    list_parser.add_argument("--session", type=Path, required=True)
    list_parser.add_argument("--output", type=Path)
    list_parser.add_argument("--include-preview", action="store_true", help="Show bounded user-message previews locally for scope review")

    measure_parser = subparsers.add_parser("measure", help="Measure selected UC workflow turns")
    measure_parser.add_argument("--selection", type=Path, required=True)
    measure_parser.add_argument("--output", type=Path)
    measure_parser.add_argument("--write-run", action="store_true", help="Atomically persist a validated schema-4 observation into the selected run")
    verify_parser = subparsers.add_parser("verify", help="Validate retained token evidence and optionally replay raw sessions")
    verify_parser.add_argument("--run", type=Path, required=True)
    verify_parser.add_argument("--session-root", type=Path)

    args = parser.parse_args()
    if args.command == "list":
        analyzed = analyze_session(args.session.expanduser().resolve())
        value = {
            "session": analyzed["session"],
            "turns": [public_turn(turn, include_preview=args.include_preview) for turn in analyzed["turns"]],
            "diagnostics": analyzed["diagnostics"],
        }
        write_json(value, args.output)
    elif args.command == "verify":
        write_json(verify_run(args.run, args.session_root), None)
    else:
        if args.output and args.output.resolve() == Path(json.loads(args.selection.read_text(encoding="utf-8"))["run_artifact"]).resolve():
            raise ValueError("--output cannot overwrite the canonical run; use --write-run")
        result = measure(args.selection)
        if args.write_run:
            persist_measurement(args.selection, result)
        if args.output or not args.write_run:
            write_json(result, args.output)


if __name__ == "__main__":
    try:
        main()
    except (OSError, json.JSONDecodeError, ValueError, KeyError, TypeError) as exc:
        raise SystemExit(f"token measurement error: {exc}")
