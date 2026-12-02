#!/usr/bin/env python3
"""Validate and calculate deterministic use-case generation audit metrics."""

import argparse
import importlib.util
import json
import os
import re
import statistics
import sys
import tempfile
from datetime import datetime
from pathlib import Path


def number(value, field):
    if value is None:
        return None
    if not isinstance(value, (int, float)) or isinstance(value, bool) or value < 0:
        raise ValueError(f"{field} must be a non-negative number or null")
    return value


def required_text(value, field):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field} must be a non-empty string")
    return value.strip()


REPAIR_UPPER_BOUND = 10
REPO_ROOT = Path(__file__).resolve().parents[4]
CATALOG_PATH = REPO_ROOT / "docs/00-context/security/OWASP-2025-SECURITY-CATALOG.json"
NOT_EVALUABLE_REASONS = ("not_applicable", "insufficient_evidence")
# Scoring rules v2: researcher exclusions leave the denominator; a complete run
# may keep unmet/not_evaluable SRs only after the repair UPPER BOUND is reached.
SCORING_RULES_VERSION = 2
EXCLUSION_CATEGORIES = ("requires_new_ui_or_api", "environment_constraint", "scoped_behavior_absent")
UI_FLOW_METRICS_VERSION = 2
UI_CHECKPOINT_WEIGHTS = {
    "visible_elements": 20,
    "hierarchy_layout": 25,
    "spacing_dimensions": 15,
    "typography_colors_assets": 15,
    "interaction_states": 15,
    "responsive_behavior": 10,
}


def evidence_list(value, field):
    if not isinstance(value, list) or not value:
        raise ValueError(f"{field} must be a non-empty evidence array")
    for index, item in enumerate(value):
        if isinstance(item, str):
            required_text(item, f"{field}[{index}]")
        elif isinstance(item, dict):
            required_text(item.get("locator"), f"{field}[{index}].locator")
            required_text(item.get("observation"), f"{field}[{index}].observation")
        else:
            raise ValueError(f"{field}[{index}] must be a string or evidence object")
    return value


def validate_ui_flow_assessment(data, run_complete, mode, source_revision):
    """Derive UI/flow metadata from retained v2 checkpoint evidence."""
    version = data.get("ui_flow_metrics_version")
    if version is None:
        # Historical runs retain their original contract. Every newly initialized
        # run receives version 2 and cannot complete without the assessment below.
        for field in ("ui_accuracy_percent", "flow_accuracy_percent"):
            value = data.get(field)
            if value is not None and (not isinstance(value, (int, float)) or isinstance(value, bool) or not 0 <= value <= 100):
                raise ValueError(f"{field} must be between 0 and 100 or null")
        return
    if version != UI_FLOW_METRICS_VERSION:
        raise ValueError(f"ui_flow_metrics_version must be {UI_FLOW_METRICS_VERSION}")

    assessment = data.get("ui_flow_assessment")
    if not isinstance(assessment, dict):
        raise ValueError("ui_flow_assessment must be an object for UI/flow metrics v2")
    assessed_revision = assessment.get("source_revision")
    if run_complete:
        required_text(assessed_revision, "ui_flow_assessment.source_revision")
        if assessed_revision != source_revision:
            raise ValueError("ui_flow_assessment.source_revision must equal security.source_revision")

    ui = assessment.get("ui")
    if not isinstance(ui, dict):
        raise ValueError("ui_flow_assessment.ui must be an object")
    ui_status = ui.get("status")
    derived_ui = None
    if ui_status == "not_applicable":
        if ui.get("not_applicable_reason") != "no_referenced_design":
            raise ValueError("UI not_applicable requires not_applicable_reason=no_referenced_design")
    elif ui_status == "scored":
        reference = ui.get("reference_design")
        if not isinstance(reference, dict):
            raise ValueError("scored UI requires reference_design")
        required_text(reference.get("dataset_id"), "ui_flow_assessment.ui.reference_design.dataset_id")
        if reference.get("integrity_status") != "passed":
            raise ValueError("scored UI requires reference_design.integrity_status=passed")
        node_ids = reference.get("node_ids")
        if not isinstance(node_ids, list) or not node_ids or any(not isinstance(v, str) or not v.strip() for v in node_ids):
            raise ValueError("scored UI requires non-empty reference_design.node_ids")
        evidence_list(ui.get("runtime_captures"), "ui_flow_assessment.ui.runtime_captures")
        coverage = number(ui.get("structural_coverage_percent"), "ui_flow_assessment.ui.structural_coverage_percent")
        if coverage != 100:
            receipt_relative = "docs/02-construction/implementation/UC-001/runs/UC-001-LUNA-MEDIUM-R1/ui-completion-decision.json"
            exception = ui.get("completion_exception")
            receipt_path = REPO_ROOT / receipt_relative
            if (
                not run_complete
                or data.get("run_id") != "UC-001-LUNA-MEDIUM-R1"
                or data.get("uc_id") != "UC-001"
                or source_revision != "sha256:b9e02bc1ce6511c7ba5b8499c631b57c4e5c8c3cb2b26b02edbe953d21bfb092"
                or reference.get("dataset_id") != "clicon-v2-2026-12-01"
                or len(data.get("repairs", [])) != REPAIR_UPPER_BOUND
                or not isinstance(exception, dict)
                or exception.get("decision_artifact") != receipt_relative
                or not receipt_path.is_file()
            ):
                raise ValueError("scored UI requires 100% structural coverage")
            decision = json.loads(receipt_path.read_text(encoding="utf-8"))
            if (
                decision.get("artifact_type") != "run-scoped-ui-completion-decision"
                or decision.get("scope") != "this_run_only"
                or decision.get("run_id") != data.get("run_id")
                or decision.get("uc_id") != data.get("uc_id")
                or decision.get("researcher_id") != data.get("experiment_configuration", {}).get("researcher_id")
                or decision.get("dataset_id") != reference.get("dataset_id")
                or decision.get("source_revision") != source_revision
                or decision.get("repair_bound_reached") != REPAIR_UPPER_BOUND
                or decision.get("structural_coverage_status") != "incomplete"
                or not isinstance(decision.get("remaining_gaps"), list)
                or not decision["remaining_gaps"]
            ):
                raise ValueError("UC-001 UI completion decision is invalid")
            required_text(decision.get("approval_source"), "UI completion decision approval_source")
        checkpoints = ui.get("weighted_checkpoints")
        if not isinstance(checkpoints, dict) or set(checkpoints) != set(UI_CHECKPOINT_WEIGHTS):
            raise ValueError("UI weighted_checkpoints must contain exactly the six canonical checkpoint groups")
        weighted_total = 0.0
        for name, expected_weight in UI_CHECKPOINT_WEIGHTS.items():
            row = checkpoints.get(name)
            if not isinstance(row, dict):
                raise ValueError(f"ui_flow_assessment.ui.weighted_checkpoints.{name} must be an object")
            if row.get("weight_percent") != expected_weight:
                raise ValueError(f"UI checkpoint {name} weight must be {expected_weight}")
            score = number(row.get("score_percent"), f"ui_flow_assessment.ui.weighted_checkpoints.{name}.score_percent")
            if score is None or score > 100:
                raise ValueError(f"UI checkpoint {name} score must be between 0 and 100")
            evidence_list(row.get("evidence"), f"ui_flow_assessment.ui.weighted_checkpoints.{name}.evidence")
            weighted_total += expected_weight * score / 100
        similarity = ui.get("perceptual_similarity")
        if not isinstance(similarity, dict):
            raise ValueError("scored UI requires perceptual_similarity metadata")
        similarity_score = similarity.get("score")
        if similarity_score is None:
            required_text(similarity.get("unavailable_reason"), "ui_flow_assessment.ui.perceptual_similarity.unavailable_reason")
        elif not isinstance(similarity_score, (int, float)) or isinstance(similarity_score, bool) or not 0 <= similarity_score <= 1:
            raise ValueError("perceptual_similarity.score must be between 0 and 1 or null")
        if similarity.get("target") != 0.9:
            raise ValueError("perceptual_similarity.target must be 0.9")
        derived_ui = round(weighted_total, 2)
        if coverage != 100 and decision.get("accepted_ui_score_percent") != derived_ui:
            raise ValueError("UC-001 UI completion decision does not match the evidence-derived score")
    elif run_complete or ui_status not in {None, "pending"}:
        raise ValueError("complete v2 runs require UI status scored or not_applicable")

    flow = assessment.get("flow")
    if not isinstance(flow, dict):
        raise ValueError("ui_flow_assessment.flow must be an object")
    flow_status = flow.get("status")
    derived_flow = None
    if flow_status == "not_applicable":
        if flow.get("not_applicable_reason") != "no_executable_flow":
            raise ValueError("flow not_applicable requires not_applicable_reason=no_executable_flow")
    elif flow_status == "scored":
        checkpoints = flow.get("checkpoints")
        if not isinstance(checkpoints, list) or not checkpoints:
            raise ValueError("scored flow requires a non-empty checkpoints array")
        seen = set()
        satisfied = 0
        evaluable = 0
        non_evaluable = 0
        for index, row in enumerate(checkpoints):
            field = f"ui_flow_assessment.flow.checkpoints[{index}]"
            if not isinstance(row, dict):
                raise ValueError(f"{field} must be an object")
            checkpoint_id = required_text(row.get("id"), f"{field}.id")
            if checkpoint_id in seen:
                raise ValueError(f"duplicate flow checkpoint id: {checkpoint_id}")
            seen.add(checkpoint_id)
            status = row.get("status")
            if status not in {"satisfied", "unsatisfied", "not_evaluable"}:
                raise ValueError(f"{field}.status is invalid")
            evidence_list(row.get("evidence"), f"{field}.evidence")
            if status == "not_evaluable":
                required_text(row.get("not_evaluable_reason"), f"{field}.not_evaluable_reason")
                non_evaluable += 1
            else:
                evaluable += 1
                satisfied += status == "satisfied"
        if evaluable == 0:
            raise ValueError("scored flow requires at least one evaluable checkpoint")
        derived_flow = round(satisfied / evaluable * 100, 2)
        flow["satisfied_checkpoints"] = satisfied
        flow["evaluable_checkpoints"] = evaluable
        flow["non_evaluable_checkpoints"] = non_evaluable
    elif run_complete or flow_status not in {None, "pending"}:
        raise ValueError("complete v2 runs require flow status scored or not_applicable")

    if mode == "check":
        if data.get("ui_accuracy_percent") != derived_ui:
            raise ValueError("ui_accuracy_percent does not match the evidence-derived UI assessment")
        if data.get("flow_accuracy_percent") != derived_flow:
            raise ValueError("flow_accuracy_percent does not match the evidence-derived flow assessment")
    data["ui_accuracy_percent"] = derived_ui
    data["flow_accuracy_percent"] = derived_flow


def parse_iso(value, field):
    raw = required_text(value, field)
    try:
        parsed = datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError(f"{field} must be an ISO-8601 timestamp") from None
    if parsed.tzinfo is None:
        raise ValueError(f"{field} must include a timezone")
    return parsed


def validate_exclusions(data, cwe_by_sec):
    """Return the SEC IDs a researcher excluded after first-pass generation (rules v2)."""
    security = data.get("security", {})
    exclusions = security.get("exclusions", [])
    if data.get("scoring_rules_version") != SCORING_RULES_VERSION:
        if exclusions:
            raise ValueError("security.exclusions requires scoring_rules_version=2")
        return set()
    if data.get("residual_risk_acceptances"):
        raise ValueError("scoring_rules_version=2 replaces residual_risk_acceptances with security.exclusions")
    if not isinstance(exclusions, list):
        raise ValueError("security.exclusions must be an array")
    frozen = security.get("frozen_sec_ids") or []
    first_pass_rows = {
        row.get("sec_id"): row for row in data.get("first_pass_security", {}).get("requirements", []) if isinstance(row, dict)
    }
    initial_end = data.get("timing_wall_clock", {}).get("initial_ended_at")
    excluded = set()
    for index, item in enumerate(exclusions):
        field = f"security.exclusions[{index}]"
        if not isinstance(item, dict):
            raise ValueError(f"{field} must be an object")
        sec_id = required_text(item.get("sec_id"), f"{field}.sec_id")
        if sec_id in excluded or sec_id not in frozen:
            raise ValueError(f"{field}.sec_id must be a unique frozen SEC ID")
        if item.get("cwe_id") != cwe_by_sec.get(sec_id):
            raise ValueError(f"{field}.cwe_id must match the canonical catalog CWE for {sec_id}")
        required_text(item.get("sr_id"), f"{field}.sr_id")
        if item.get("category") not in EXCLUSION_CATEGORIES:
            raise ValueError(f"{field}.category must be one of {', '.join(EXCLUSION_CATEGORIES)}")
        if item.get("phase") != "post_generation":
            raise ValueError(f"{field}.phase must be post_generation; pre-generation exclusion is non-selection in the configuration")
        required_text(item.get("researcher_id"), f"{field}.researcher_id")
        excluded_at = parse_iso(item.get("excluded_at"), f"{field}.excluded_at")
        if initial_end and excluded_at < parse_iso(initial_end, "timing_wall_clock.initial_ended_at"):
            raise ValueError(f"{field}.excluded_at must follow first-pass generation")
        required_text(item.get("rationale"), f"{field}.rationale")
        first_pass_row = first_pass_rows.get(sec_id)
        if first_pass_row is None or item.get("first_pass_status") != first_pass_row.get("status"):
            raise ValueError(f"{field}.first_pass_status must preserve the frozen first-pass status")
        if item.get("status_before_exclusion") not in {"unmet", "not_evaluable"}:
            raise ValueError(f"{field}.status_before_exclusion must be unmet or not_evaluable; a met SR is never excluded")
        excluded.add(sec_id)
    security["excluded_sec_ids"] = sorted(excluded)
    return excluded


def effective_counts(rows, excluded):
    kept = [row for row in rows if isinstance(row, dict) and row.get("sec_id") not in excluded]
    counts = {"total": len(kept), "met": 0, "unmet": 0, "not_evaluable": 0}
    for row in kept:
        if row.get("status") in counts:
            counts[row["status"]] += 1
    counts["not_evaluable_breakdown"] = not_evaluable_breakdown(kept)
    counts["acceptance_percent"] = None if not counts["total"] else round(counts["met"] / counts["total"] * 100, 2)
    return counts


def load_catalog_identity():
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    version = f"{catalog.get('catalog_id')}@{catalog.get('catalog_version')}"
    cwe_by_sec = {item["sec_id"]: item["cwe_id"] for item in catalog.get("requirements", [])}
    if not cwe_by_sec:
        raise ValueError("canonical security catalog must map SEC IDs to CWE IDs")
    return version, cwe_by_sec


def not_evaluable_breakdown(rows):
    counts = {reason: 0 for reason in NOT_EVALUABLE_REASONS}
    for row in rows:
        if isinstance(row, dict) and row.get("status") == "not_evaluable" and row.get("not_evaluable_reason") in counts:
            counts[row["not_evaluable_reason"]] += 1
    return counts


def apply_breakdown(container, rows, field):
    derived = not_evaluable_breakdown(rows)
    existing = container.get("not_evaluable_breakdown")
    if isinstance(existing, dict) and all(value is None for value in existing.values()):
        existing = None
    if existing is not None and existing != derived:
        raise ValueError(f"{field}.not_evaluable_breakdown must equal the per-SR not_evaluable reasons")
    container["not_evaluable_breakdown"] = derived


def validate_first_pass_security(data, repairs, cwe_by_sec, excluded=frozenset()):
    snapshot = data.get("first_pass_security")
    if snapshot is None:
        has_assessments = bool(data.get("security", {}).get("requirements"))
        if (has_assessments or repairs or data.get("run_status") == "complete") and data.get("model_selection_gate_version") == 3:
            raise ValueError("first_pass_security must be frozen with the first-pass audit before repair-001")
        return
    if not isinstance(snapshot, dict):
        raise ValueError("first_pass_security must be an object")
    revision = required_text(snapshot.get("source_revision"), "first_pass_security.source_revision")
    initial_end = data.get("timing_provenance", {}).get("initial_end", {})
    if revision != initial_end.get("source_revision"):
        raise ValueError("first_pass_security.source_revision must match the first-pass source revision")
    rows = snapshot.get("requirements")
    frozen = data.get("security", {}).get("frozen_sec_ids")
    if not isinstance(rows, list) or not isinstance(frozen, list) or len(rows) != len(frozen):
        raise ValueError("first_pass_security requires one row per frozen SR")
    statuses = {"met": 0, "unmet": 0, "not_evaluable": 0}
    seen = set()
    seen_sr_ids = set()
    for index, row in enumerate(rows):
        if not isinstance(row, dict):
            raise ValueError(f"first_pass_security.requirements[{index}] is invalid")
        sr_id = required_text(row.get("sr_id"), f"first_pass_security.requirements[{index}].sr_id")
        sec_id = required_text(row.get("sec_id"), f"first_pass_security.requirements[{index}].sec_id")
        status = row.get("status")
        if sec_id in seen or sr_id in seen_sr_ids or status not in statuses:
            raise ValueError(f"first_pass_security.requirements[{index}] has duplicate ID or invalid status")
        if row.get("category") != sec_id[4:7]:
            raise ValueError(f"first_pass_security.requirements[{index}].category must match SEC ID")
        validate_security_evidence(row, index, revision, status, cwe_by_sec)
        required_text(row.get("rationale"), f"first_pass_security.requirements[{index}].rationale")
        seen.add(sec_id)
        seen_sr_ids.add(sr_id)
        statuses[status] += 1
    if seen != set(frozen):
        raise ValueError("first_pass_security SEC IDs must match the frozen Prompt E list")
    current_rows = data.get("security", {}).get("requirements", [])
    if isinstance(current_rows, list) and current_rows:
        current_pairs = {(row.get("sr_id"), row.get("sec_id")) for row in current_rows if isinstance(row, dict)}
        first_pass_pairs = {(row["sr_id"], row["sec_id"]) for row in rows if row["sec_id"] not in excluded}
        if not current_pairs.issubset(first_pass_pairs) or (data.get("run_status") == "complete" and current_pairs != first_pass_pairs):
            raise ValueError("first_pass_security SR/SEC mapping must match current security requirements")
    for key, value in {"total": len(rows), **statuses}.items():
        if type(snapshot.get(key)) is not int or snapshot.get(key) != value:
            raise ValueError(f"first_pass_security.{key} must equal frozen first-pass rows")
    apply_breakdown(snapshot, rows, "first_pass_security")
    if data.get("scoring_rules_version") == SCORING_RULES_VERSION:
        # The frozen rows stay untouched; the comparable first-pass result excludes researcher-excluded SRs.
        snapshot["effective"] = effective_counts(rows, excluded)


def validate_security_evidence(requirement, index, source_revision, status, cwe_by_sec):
    field = f"security.requirements[{index}]"
    sec_id = requirement.get("sec_id")
    if requirement.get("cwe_id") != cwe_by_sec.get(sec_id):
        raise ValueError(f"{field}.cwe_id must match the canonical catalog CWE for {sec_id}")
    applicability = requirement.get("applicability")
    if applicability not in {"applicable", "not_applicable", "indeterminate"}:
        raise ValueError(f"{field}.applicability is invalid")
    required_text(requirement.get("applicability_basis"), f"{field}.applicability_basis")
    if status in {"met", "unmet"} and applicability != "applicable":
        raise ValueError(f"{field} {status} requires applicability=applicable")

    evidence = requirement.get("evidence")
    if not isinstance(evidence, list) or not evidence:
        raise ValueError(f"{field}.evidence must contain structured inspectable evidence")
    allowed_types = {"source", "configuration", "build", "runtime"}
    for evidence_index, item in enumerate(evidence):
        evidence_field = f"{field}.evidence[{evidence_index}]"
        if not isinstance(item, dict):
            raise ValueError(f"{evidence_field} must be an object, not a free-form string")
        if item.get("type") not in allowed_types:
            raise ValueError(f"{evidence_field}.type is invalid")
        required_text(item.get("locator"), f"{evidence_field}.locator")
        required_text(item.get("observation"), f"{evidence_field}.observation")
        evidence_revision = required_text(item.get("source_revision"), f"{evidence_field}.source_revision")
        if source_revision and evidence_revision != source_revision:
            raise ValueError(f"{evidence_field}.source_revision must match security.source_revision")

    counter_check = requirement.get("counter_evidence_check")
    if not isinstance(counter_check, dict):
        raise ValueError(f"{field}.counter_evidence_check must be an object")
    locations = counter_check.get("locations_checked")
    if not isinstance(locations, list) or not locations or any(
        not isinstance(location, str) or not location.strip() for location in locations
    ):
        raise ValueError(f"{field}.counter_evidence_check.locations_checked must contain inspectable locations")
    counter_result = counter_check.get("result")
    if counter_result not in {"none_found", "contradiction_found", "not_applicable"}:
        raise ValueError(f"{field}.counter_evidence_check.result is invalid")
    required_text(counter_check.get("observation"), f"{field}.counter_evidence_check.observation")
    if status == "met" and counter_result != "none_found":
        raise ValueError(f"{field} met requires a completed counter-evidence check with no contradiction")
    if applicability == "not_applicable" and status != "not_evaluable":
        raise ValueError(f"{field} not_applicable must use status=not_evaluable")
    if applicability == "not_applicable" and counter_result != "not_applicable":
        raise ValueError(f"{field} not_applicable requires counter-evidence result=not_applicable")
    reason = requirement.get("not_evaluable_reason")
    if status == "not_evaluable":
        expected_reason = "not_applicable" if applicability == "not_applicable" else "insufficient_evidence"
        if reason != expected_reason:
            raise ValueError(f"{field}.not_evaluable_reason must be {expected_reason} for applicability={applicability}")
    elif reason is not None:
        raise ValueError(f"{field}.not_evaluable_reason is only allowed when status=not_evaluable")


def warn_on_suspicious_historical_match(current_path, data):
    """Compare only after the current assessment is complete; never mutate its statuses."""
    if data.get("run_status") != "complete":
        return
    current_requirements = data.get("security", {}).get("requirements", [])
    current_vector = {
        item.get("sec_id"): item.get("status")
        for item in current_requirements
        if isinstance(item, dict) and item.get("sec_id") and item.get("status")
    }
    if not current_vector:
        return
    current_counts = tuple(
        sum(1 for value in current_vector.values() if value == status)
        for status in ("met", "unmet", "not_evaluable")
    )
    repo_root = REPO_ROOT
    experiments_root = repo_root / "docs" / "05-experiments"
    exact_matches = []
    count_matches = []
    for candidate in experiments_root.rglob("*.json"):
        try:
            if candidate.resolve() == current_path.resolve():
                continue
            historical = json.loads(candidate.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        historical_requirements = historical.get("security", {}).get("requirements", [])
        historical_vector = {
            item.get("sec_id"): item.get("status")
            for item in historical_requirements
            if isinstance(item, dict) and item.get("sec_id") and item.get("status")
        }
        if not historical_vector:
            continue
        relative = candidate.relative_to(repo_root).as_posix()
        if historical_vector == current_vector:
            exact_matches.append(relative)
            continue
        historical_counts = tuple(
            sum(1 for value in historical_vector.values() if value == status)
            for status in ("met", "unmet", "not_evaluable")
        )
        if len(historical_vector) == len(current_vector) and historical_counts == current_counts:
            count_matches.append(relative)
    if exact_matches:
        print(
            "audit warning: current frozen security status vector exactly matches: " + ", ".join(sorted(exact_matches)),
            file=sys.stderr,
        )
    if count_matches:
        print(
            "audit warning: current met/unmet/not_evaluable counts match: " + ", ".join(sorted(count_matches)),
            file=sys.stderr,
        )


def reject_reused_timing(current_path, data):
    """Fail closed when another UC/run uses the same millisecond timing pair."""
    if data.get("run_status") != "complete":
        return
    current_identity = (data.get("uc_id"), data.get("run_id"))
    wall = data.get("timing_wall_clock", {})
    current_pairs = {(wall.get("initial_started_epoch_ms"), wall.get("initial_ended_epoch_ms")): "initial_generation"}
    for repair in data.get("repairs", []):
        if repair.get("timing_method") == "researcher_approved_estimate":
            continue
        repair_wall = repair.get("timing_wall_clock", {})
        current_pairs[(repair_wall.get("started_epoch_ms"), repair_wall.get("ended_epoch_ms"))] = repair.get("repair_id")
    repo_root = Path(__file__).resolve().parents[4]
    for candidate in (repo_root / "docs" / "05-experiments").rglob("*.json"):
        try:
            if candidate.resolve() == current_path.resolve():
                continue
            historical = json.loads(candidate.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if (historical.get("uc_id"), historical.get("run_id")) == current_identity:
            continue
        historical_wall = historical.get("timing_wall_clock", {})
        historical_pairs = {(historical_wall.get("initial_started_epoch_ms"), historical_wall.get("initial_ended_epoch_ms")): "initial_generation"}
        for repair in historical.get("repairs", []):
            if repair.get("timing_method") == "researcher_approved_estimate":
                continue
            repair_wall = repair.get("timing_wall_clock", {})
            historical_pairs[(repair_wall.get("started_epoch_ms"), repair_wall.get("ended_epoch_ms"))] = repair.get("repair_id")
        reused = {pair for pair in current_pairs if None not in pair and pair in historical_pairs}
        if reused:
            pair = sorted(reused)[0]
            raise ValueError(
                f"timing pair {pair} is reused by another UC/run in {candidate.relative_to(repo_root).as_posix()}"
            )


def timestamp_pair(iso_value, epoch_ms_value, field):
    iso_text = required_text(iso_value, f"{field}.iso")
    if not isinstance(epoch_ms_value, int) or isinstance(epoch_ms_value, bool) or epoch_ms_value < 0:
        raise ValueError(f"{field}.epoch_ms must be a non-negative integer")
    try:
        parsed = datetime.fromisoformat(iso_text.replace("Z", "+00:00"))
    except ValueError as exc:
        raise ValueError(f"{field}.iso must be valid ISO-8601") from exc
    if parsed.tzinfo is None:
        raise ValueError(f"{field}.iso must include a timezone")
    parsed_epoch_ms = round(parsed.timestamp() * 1000)
    if abs(parsed_epoch_ms - epoch_ms_value) > 1000:
        raise ValueError(f"{field} ISO and epoch values differ by more than one second")
    return epoch_ms_value


def validate_timing_identity(provenance, field, data, phase, event, at, epoch_ms, source_revision):
    if not isinstance(provenance, dict):
        raise ValueError(f"{field} must be an object")
    expected = {
        "uc_id": required_text(data.get("uc_id"), "uc_id"),
        "run_id": required_text(data.get("run_id"), "run_id"),
        "phase": phase,
        "event": event,
        "source_revision": source_revision,
    }
    for key, value in expected.items():
        if provenance.get(key) != value:
            raise ValueError(f"{field}.{key} must identify the current timing event")
    if provenance.get("at") != at or provenance.get("epoch_ms") != epoch_ms:
        raise ValueError(f"{field} timestamp must match timing_wall_clock")


def atomic_write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    existing_mode = path.stat().st_mode if path.exists() else None
    temporary_name = None
    try:
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False) as temporary:
            temporary_name = temporary.name
            json.dump(data, temporary, ensure_ascii=False, indent=2)
            temporary.write("\n")
            temporary.flush()
            os.fsync(temporary.fileno())
        if existing_mode is not None:
            os.chmod(temporary_name, existing_mode)
        os.replace(temporary_name, path)
    finally:
        if temporary_name and Path(temporary_name).exists():
            Path(temporary_name).unlink()


def validate_model(model, field, allow_same=False, enforce_selection=True):
    if not isinstance(model, dict):
        raise ValueError(f"{field} must be an object")
    label = required_text(model.get("requested_label"), f"{field}.requested_label")
    model_id = required_text(model.get("requested_model_id"), f"{field}.requested_model_id")
    effort = required_text(model.get("requested_reasoning_effort"), f"{field}.requested_reasoning_effort")
    mode = required_text(model.get("requested_reasoning_mode"), f"{field}.requested_reasoning_mode")
    if allow_same and model_id == "same-as-generation":
        if effort != "same-as-generation" or mode != "same-as-generation":
            raise ValueError(f"{field} must use same-as-generation consistently")
        return label, model_id, effort, mode
    forbidden_requested = {"null", "unknown", "not-requested", "not-specified", "unavailable"}
    if enforce_selection and (label.lower() in forbidden_requested or model_id.lower() in forbidden_requested):
        raise ValueError(f"{field} requested model fields must come from a confirmed model selection")
    if effort not in {"none", "low", "medium", "high", "xhigh", "max"}:
        raise ValueError(f"{field}.requested_reasoning_effort is invalid")
    if mode not in {"standard", "pro"}:
        raise ValueError(f"{field}.requested_reasoning_mode is invalid")
    if label.lower() == "sol light" and (model_id != "gpt-5.6-sol" or effort != "low"):
        raise ValueError("Sol Light must map to gpt-5.6-sol with low reasoning effort")
    if label.lower() == "luna medium" and (model_id != "gpt-5.6-luna" or effort != "medium"):
        raise ValueError("Luna Medium must map to gpt-5.6-luna with medium reasoning effort")
    if label.lower() == "terra medium" and (model_id != "gpt-5.6-terra" or effort != "medium"):
        raise ValueError("Terra Medium must map to gpt-5.6-terra with medium reasoning effort")
    return label, model_id, effort, mode


def main(path_string, mode="preview"):
    path = Path(path_string)
    data = json.loads(path.read_text(encoding="utf-8"))
    legacy_pre_gate = data.get("legacy_pre_gate") is True

    replicate_index = data.get("replicate_index")
    if not isinstance(replicate_index, int) or isinstance(replicate_index, bool) or replicate_index < 1:
        raise ValueError("replicate_index must be a positive integer")
    run_order = data.get("run_order")
    if not legacy_pre_gate and (not isinstance(run_order, int) or isinstance(run_order, bool) or run_order < 1):
        raise ValueError("run_order must be a positive integer for gate-version-2 runs")
    audit_protocol = data.get("audit_protocol")
    if audit_protocol not in {"fixed", "matched", "cross"}:
        raise ValueError("audit_protocol must be fixed, matched, or cross")
    gate_version = data.get("model_selection_gate_version")
    if not legacy_pre_gate and gate_version not in {2, 3}:
        raise ValueError("model_selection_gate_version must be 2 or 3 for new runs; only historical runs may set legacy_pre_gate=true")
    if not legacy_pre_gate:
        configuration = data.get("experiment_configuration")
        if not isinstance(configuration, dict):
            raise ValueError("experiment_configuration must be an object for gate-version-2 runs")
        for field in ("configuration_id", "comparison_group_id", "researcher_id", "artifact", "run_projection"):
            required_text(configuration.get(field), f"experiment_configuration.{field}")
        checksum = required_text(configuration.get("checksum"), "experiment_configuration.checksum")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", checksum.lower()) is None:
            raise ValueError("experiment_configuration.checksum must be a complete SHA-256 checksum")
        run_id = required_text(data.get("run_id"), "run_id")
        if run_id not in configuration["run_projection"]:
            raise ValueError("experiment_configuration.run_projection must identify run_id")
    _, generation_id, generation_effort, generation_mode = validate_model(
        data.get("generation_model"), "generation_model", enforce_selection=not legacy_pre_gate
    )
    validate_model(data.get("audit_model"), "audit_model", allow_same=True, enforce_selection=not legacy_pre_gate)
    data["model_configuration_key"] = f"{generation_id}::{generation_effort}::{generation_mode}::r{replicate_index}"

    if "business" in data:
        raise ValueError("business metrics are outside this research scope")

    security = data.setdefault("security", {})
    for obsolete_field in ("evaluation_stage", "tool_evidence"):
        if obsolete_field in security:
            raise ValueError(f"security.{obsolete_field} is not part of source-based generation scoring")
    run_complete = data.get("run_status") == "complete"
    catalog_version, cwe_by_sec = load_catalog_identity()
    if run_complete and security.get("catalog_version") != catalog_version:
        raise ValueError(f"security.catalog_version must be {catalog_version}")
    rules_v2 = data.get("scoring_rules_version") == SCORING_RULES_VERSION
    if data.get("scoring_rules_version") not in (None, SCORING_RULES_VERSION):
        raise ValueError(f"scoring_rules_version must be {SCORING_RULES_VERSION} for new runs")
    excluded = validate_exclusions(data, cwe_by_sec)
    source_revision = security.get("source_revision")
    if run_complete:
        source_revision = required_text(source_revision, "security.source_revision")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", source_revision.lower()) is None:
            raise ValueError("security.source_revision must be a complete SHA-256 checksum")
    security_total = number(security.get("total"), "security.total")
    security_met = number(security.get("met"), "security.met")
    security_unmet = number(security.get("unmet"), "security.unmet")
    security_unknown = number(security.get("not_evaluable", 0), "security.not_evaluable")
    if run_complete and None in (security_total, security_met, security_unmet, security_unknown):
        raise ValueError("complete runs require non-null security total, met, unmet, and not_evaluable counts")
    if run_complete and any(not isinstance(value, int) or isinstance(value, bool) for value in (security_total, security_met, security_unmet, security_unknown)):
        raise ValueError("complete source-based security counts must be integers")
    if None not in (security_total, security_met, security_unmet, security_unknown) and security_met + security_unmet + security_unknown != security_total:
        raise ValueError("security counts must sum to security.total")
    security["acceptance_percent"] = None if not security_total or security_met is None else round(security_met / security_total * 100, 2)

    categories = security.setdefault("categories", {})
    allowed_categories = tuple(f"A{index:02d}" for index in range(1, 11))
    unexpected = set(categories) - set(allowed_categories)
    if unexpected:
        raise ValueError(f"security categories outside research scope: {sorted(unexpected)}")
    if run_complete and set(categories) != set(allowed_categories):
        raise ValueError("complete runs must contain source-based totals for every A01-A10 category")
    category_sums = {"total": 0, "met": 0, "unmet": 0, "not_evaluable": 0}
    complete_categories = True
    for category in allowed_categories:
        values = categories.setdefault(category, {})
        category_total = number(values.get("total"), f"security.categories.{category}.total")
        category_met = number(values.get("met"), f"security.categories.{category}.met")
        category_unmet = number(values.get("unmet"), f"security.categories.{category}.unmet")
        category_unknown = number(values.get("not_evaluable", 0), f"security.categories.{category}.not_evaluable")
        if None in (category_total, category_met, category_unmet, category_unknown):
            complete_categories = False
        else:
            if run_complete and any(not isinstance(value, int) or isinstance(value, bool) for value in (category_total, category_met, category_unmet, category_unknown)):
                raise ValueError(f"{category} source-based security counts must be integers")
            if category_met + category_unmet + category_unknown != category_total:
                raise ValueError(f"{category} security counts must sum to category total")
            category_sums["total"] += category_total
            category_sums["met"] += category_met
            category_sums["unmet"] += category_unmet
            category_sums["not_evaluable"] += category_unknown
        values["coverage_percent"] = None if not category_total or category_met is None else round(category_met / category_total * 100, 2)
    if complete_categories:
        for field, value in category_sums.items():
            existing = security_total if field == "total" else security.get(field)
            if existing is not None and existing != value:
                raise ValueError(f"security.{field} must equal the sum of active security categories")
            security[field] = value
        security["acceptance_percent"] = None if not security["total"] else round(security["met"] / security["total"] * 100, 2)

    requirements = security.get("requirements", [])
    if not isinstance(requirements, list):
        raise ValueError("security.requirements must be an array")
    if run_complete and len(requirements) != security_total:
        raise ValueError("complete runs require exactly one source-based assessment row per frozen SR")
    seen_sr_ids = set()
    seen_sec_ids = set()
    requirement_counts = {"met": 0, "unmet": 0, "not_evaluable": 0}
    category_requirement_counts = {
        category: {"total": 0, "met": 0, "unmet": 0, "not_evaluable": 0}
        for category in allowed_categories
    }
    for index, requirement in enumerate(requirements):
        if not isinstance(requirement, dict):
            raise ValueError(f"security.requirements[{index}] must be an object")
        sr_id = required_text(requirement.get("sr_id"), f"security.requirements[{index}].sr_id")
        sec_id = required_text(requirement.get("sec_id"), f"security.requirements[{index}].sec_id")
        category = required_text(requirement.get("category"), f"security.requirements[{index}].category")
        if sr_id in seen_sr_ids:
            raise ValueError(f"duplicate source-based SR result: {sr_id}")
        if sec_id in seen_sec_ids:
            raise ValueError(f"duplicate source-based SEC result: {sec_id}")
        if category not in allowed_categories:
            raise ValueError(f"security.requirements[{index}].category is invalid")
        if re.fullmatch(r"SEC-A[0-9]{2}-[0-9]{2}", sec_id) is None or sec_id[4:7] != category:
            raise ValueError(f"security.requirements[{index}].sec_id must match its category")
        status = requirement.get("status")
        if status not in requirement_counts:
            raise ValueError(f"security.requirements[{index}].status is invalid")
        validate_security_evidence(requirement, index, source_revision, status, cwe_by_sec)
        required_text(requirement.get("rationale"), f"security.requirements[{index}].rationale")
        seen_sr_ids.add(sr_id)
        seen_sec_ids.add(sec_id)
        requirement_counts[status] += 1
        category_requirement_counts[category]["total"] += 1
        category_requirement_counts[category][status] += 1
    apply_breakdown(security, requirements, "security")
    if run_complete:
        frozen_sec_ids = security.get("frozen_sec_ids")
        if (
            not isinstance(frozen_sec_ids, list) or seen_sec_ids & excluded
            or len(frozen_sec_ids) - len(excluded) != security_total or set(frozen_sec_ids) != seen_sec_ids | excluded
        ):
            raise ValueError("security.requirements plus security.exclusions must exactly match security.frozen_sec_ids")
        for status, count in requirement_counts.items():
            if security.get(status) != count:
                raise ValueError(f"security.{status} must equal source-based requirement rows")
        for category, counts in category_requirement_counts.items():
            for field, count in counts.items():
                if categories[category].get(field) != count:
                    raise ValueError(f"security.categories.{category}.{field} must equal source-based requirement rows")

    if data.get("timing_method") != "system_timestamp_delta":
        raise ValueError("timing_method must be system_timestamp_delta")
    wall_clock = data.get("timing_wall_clock")
    if not isinstance(wall_clock, dict):
        raise ValueError("timing_wall_clock must be an object")
    prompt_start_ms = timestamp_pair(
        wall_clock.get("prompt_generation_started_at"), wall_clock.get("prompt_generation_started_epoch_ms"),
        "timing_wall_clock.prompt_generation_start"
    )
    prompt_end_ms = timestamp_pair(
        wall_clock.get("prompt_generation_ended_at"), wall_clock.get("prompt_generation_ended_epoch_ms"),
        "timing_wall_clock.prompt_generation_end"
    )
    if prompt_end_ms < prompt_start_ms:
        raise ValueError("prompt generation end timestamp must not precede start timestamp")
    prompt_time = round((prompt_end_ms - prompt_start_ms) / 1000, 3)
    initial_start_ms = timestamp_pair(
        wall_clock.get("initial_started_at"), wall_clock.get("initial_started_epoch_ms"), "timing_wall_clock.initial_start"
    )
    initial_end_ms = timestamp_pair(
        wall_clock.get("initial_ended_at"), wall_clock.get("initial_ended_epoch_ms"), "timing_wall_clock.initial_end"
    )
    if initial_end_ms < initial_start_ms:
        raise ValueError("initial end timestamp must not precede start timestamp")
    if not legacy_pre_gate:
        timing_provenance = data.get("timing_provenance")
        if not isinstance(timing_provenance, dict):
            raise ValueError("timing_provenance must bind initial timestamps to the current UC/run")
        validate_timing_identity(
            timing_provenance.get("initial_start"), "timing_provenance.initial_start", data,
            "initial_generation", "start", wall_clock.get("initial_started_at"),
            wall_clock.get("initial_started_epoch_ms"), required_text(timing_provenance.get("initial_start", {}).get("source_revision"), "timing_provenance.initial_start.source_revision")
        )
        validate_timing_identity(
            timing_provenance.get("initial_end"), "timing_provenance.initial_end", data,
            "initial_generation", "end", wall_clock.get("initial_ended_at"),
            wall_clock.get("initial_ended_epoch_ms"), required_text(timing_provenance.get("initial_end", {}).get("source_revision"), "timing_provenance.initial_end.source_revision")
        )
    timing = data.setdefault("timing_seconds", {})
    supplied_derived_timing = {key: timing.get(key) for key in ("prompt_generation", "security_repairs", "all_repairs", "whole_uc")}
    supplied_prompt_time = number(timing.get("prompt_generation"), "timing_seconds.prompt_generation")
    if prompt_time is not None and supplied_prompt_time is not None and abs(supplied_prompt_time - prompt_time) > 0.001:
        raise ValueError("timing_seconds.prompt_generation must equal prompt_generation duration")
    timing["prompt_generation"] = prompt_time
    initial_time = round((initial_end_ms - initial_start_ms) / 1000, 3)
    supplied_initial = number(timing.get("initial"), "timing_seconds.initial")
    if supplied_initial is not None and abs(supplied_initial - initial_time) > 0.001:
        raise ValueError("timing_seconds.initial must equal the system timestamp delta")
    timing["initial"] = initial_time
    repairs = data.get("repairs", [])
    if not isinstance(repairs, list):
        raise ValueError("repairs must be an array")
    if len(repairs) > REPAIR_UPPER_BOUND:
        raise ValueError(f"repair UPPER BOUND exceeded: at most {REPAIR_UPPER_BOUND} sub-prompts per run")
    validate_first_pass_security(data, repairs, cwe_by_sec, excluded)
    if rules_v2:
        remaining = security_unmet + security_unknown if None not in (security_unmet, security_unknown) else None
        security["repair_bound_reached"] = len(repairs) >= REPAIR_UPPER_BOUND
        security["remaining_non_met"] = remaining
        if run_complete and remaining and not security["repair_bound_reached"]:
            raise ValueError(
                "complete runs must repair every remaining unmet/not_evaluable SR, record a researcher exclusion, "
                f"or reach the {REPAIR_UPPER_BOUND}-repair UPPER BOUND"
            )
    allowed_repair_categories = {"technical", "security", "ui", "flow"}
    allowed_repair_triggers = {"syntax", "compile", "lint", "runtime", "sca", "security_review", "ui_review", "flow_review"}
    seen_repair_ids = set()
    repair_durations = []
    for index, repair in enumerate(repairs):
        if not isinstance(repair, dict):
            raise ValueError(f"repairs[{index}] must be an object")
        repair_id = required_text(repair.get("repair_id"), f"repairs[{index}].repair_id")
        if repair_id in seen_repair_ids:
            raise ValueError(f"duplicate repair_id: {repair_id}")
        seen_repair_ids.add(repair_id)
        required_text(repair.get("sub_prompt_path"), f"repairs[{index}].sub_prompt_path")
        category = repair.get("category")
        if category not in allowed_repair_categories:
            raise ValueError(f"repairs[{index}].category is invalid")
        if repair.get("trigger") not in allowed_repair_triggers:
            raise ValueError(f"repairs[{index}].trigger is invalid")
        required_text(repair.get("error_fingerprint"), f"repairs[{index}].error_fingerprint")
        requirement_ids = repair.get("requirement_ids")
        if not isinstance(requirement_ids, list) or any(not isinstance(value, str) or not value.strip() for value in requirement_ids):
            raise ValueError(f"repairs[{index}].requirement_ids must be an array of non-empty strings")
        if category == "security" and not any(value.startswith("SR-") for value in requirement_ids):
            raise ValueError(f"repairs[{index}] security repair must reference at least one SR ID")
        for field in ("source_revision_before", "source_revision_after", "evidence_before", "evidence_after"):
            required_text(repair.get(field), f"repairs[{index}].{field}")
        files_changed = repair.get("files_changed")
        if not isinstance(files_changed, list) or any(not isinstance(value, str) or not value.strip() for value in files_changed):
            raise ValueError(f"repairs[{index}].files_changed must be an array of non-empty strings")
        if repair.get("status") not in {"resolved", "unresolved", "blocked"}:
            raise ValueError(f"repairs[{index}].status is invalid")
        repair_timing_method = repair.get("timing_method")
        if repair_timing_method == "system_timestamp_delta":
            repair_wall_clock = repair.get("timing_wall_clock")
            if not isinstance(repair_wall_clock, dict):
                raise ValueError(f"repairs[{index}].timing_wall_clock must be an object")
            repair_start_ms = timestamp_pair(
                repair_wall_clock.get("started_at"), repair_wall_clock.get("started_epoch_ms"), f"repairs[{index}].start"
            )
            repair_end_ms = timestamp_pair(
                repair_wall_clock.get("ended_at"), repair_wall_clock.get("ended_epoch_ms"), f"repairs[{index}].end"
            )
            if repair_end_ms < repair_start_ms:
                raise ValueError(f"repairs[{index}] end timestamp must not precede start timestamp")
            if not legacy_pre_gate:
                repair_provenance = repair.get("timing_provenance")
                validate_timing_identity(
                    repair_provenance.get("start") if isinstance(repair_provenance, dict) else None,
                    f"repairs[{index}].timing_provenance.start", data, repair_id, "start",
                    repair_wall_clock.get("started_at"), repair_wall_clock.get("started_epoch_ms"),
                    required_text(repair.get("source_revision_before"), f"repairs[{index}].source_revision_before")
                )
                validate_timing_identity(
                    repair_provenance.get("end") if isinstance(repair_provenance, dict) else None,
                    f"repairs[{index}].timing_provenance.end", data, repair_id, "end",
                    repair_wall_clock.get("ended_at"), repair_wall_clock.get("ended_epoch_ms"),
                    required_text(repair.get("source_revision_after"), f"repairs[{index}].source_revision_after")
                )
            duration = round((repair_end_ms - repair_start_ms) / 1000, 3)
            supplied_duration = number(repair.get("duration_seconds"), f"repairs[{index}].duration_seconds")
            if supplied_duration is not None and abs(supplied_duration - duration) > 0.001:
                raise ValueError(f"repairs[{index}].duration_seconds must equal the system timestamp delta")
        elif repair_timing_method == "researcher_approved_estimate":
            estimate = repair.get("timing_estimate")
            if not isinstance(estimate, dict):
                raise ValueError(f"repairs[{index}].timing_estimate is required for an approved estimate")
            expected_researcher = data.get("experiment_configuration", {}).get("researcher_id")
            if estimate.get("authorized_by") != expected_researcher:
                raise ValueError(f"repairs[{index}].timing_estimate.authorized_by must match the configured researcher")
            required_text(estimate.get("approval_source"), f"repairs[{index}].timing_estimate.approval_source")
            required_text(estimate.get("basis"), f"repairs[{index}].timing_estimate.basis")
            estimate_date = parse_iso(estimate.get("approved_at"), f"repairs[{index}].timing_estimate.approved_at")
            if estimate_date.date().isoformat() < "2026-12-02":
                raise ValueError(f"repairs[{index}].timing_estimate.approved_at predates the current approval")
            repair_wall_clock = repair.get("timing_wall_clock")
            if not isinstance(repair_wall_clock, dict):
                raise ValueError(f"repairs[{index}].timing_wall_clock must retain its observed start")
            timestamp_pair(
                repair_wall_clock.get("started_at"), repair_wall_clock.get("started_epoch_ms"), f"repairs[{index}].start"
            )
            if any(key in repair_wall_clock for key in ("ended_at", "ended_epoch_ms")):
                raise ValueError(f"repairs[{index}] must not represent an estimated end as a captured timestamp")
            duration = number(estimate.get("duration_seconds"), f"repairs[{index}].timing_estimate.duration_seconds")
            if duration is None:
                raise ValueError(f"repairs[{index}].timing_estimate.duration_seconds is required")
            supplied_duration = number(repair.get("duration_seconds"), f"repairs[{index}].duration_seconds")
            if supplied_duration is not None and abs(supplied_duration - duration) > 0.001:
                raise ValueError(f"repairs[{index}].duration_seconds must equal its approved estimate")
        else:
            raise ValueError(f"repairs[{index}].timing_method must be system_timestamp_delta or researcher_approved_estimate")
        repair["duration_seconds"] = duration
        repair_durations.append(duration)
        repair_model = repair.get("model")
        if not isinstance(repair_model, dict):
            raise ValueError(f"repairs[{index}].model must record the repair model configuration")
        executed_model_id = repair_model.get("effective_model_id") or repair_model.get("requested_model_id")
        required_text(executed_model_id, f"repairs[{index}].model model ID")
        repair_effort = required_text(repair_model.get("requested_reasoning_effort"), f"repairs[{index}].model.requested_reasoning_effort")
        repair_mode = required_text(repair_model.get("requested_reasoning_mode"), f"repairs[{index}].model.requested_reasoning_mode")
        if repair_effort not in {"none", "low", "medium", "high", "xhigh", "max"}:
            raise ValueError(f"repairs[{index}].model.requested_reasoning_effort is invalid")
        if repair_mode not in {"standard", "pro"}:
            raise ValueError(f"repairs[{index}].model.requested_reasoning_mode is invalid")
    security_repairs = [repair for repair in repairs if repair.get("category") == "security"]
    security_durations = [number(repair.get("duration_seconds"), "repair.duration_seconds") for repair in security_repairs]
    timing["security_repairs"] = None if any(value is None for value in security_durations) else round(sum(security_durations), 3)
    timing["all_repairs"] = None if any(value is None for value in repair_durations) else round(sum(repair_durations), 3)
    timing["whole_uc"] = (
        None if prompt_time is None or initial_time is None or timing["all_repairs"] is None
        else round(prompt_time + initial_time + timing["all_repairs"], 3)
    )
    if mode == "check":
        fields_to_check = [("security_repairs", timing["security_repairs"]), ("all_repairs", timing["all_repairs"]), ("whole_uc", timing["whole_uc"])]
        fields_to_check.insert(0, ("prompt_generation", timing["prompt_generation"]))
        for field, calculated in fields_to_check:
            supplied = supplied_derived_timing[field]
            if supplied is None:
                raise ValueError(f"timing_seconds.{field} must be persisted before final validation")
            if abs(supplied - calculated) > 0.001:
                raise ValueError(f"timing_seconds.{field} does not match derived timing")
    data["security_repair_sub_prompt_count"] = len(security_repairs)
    data["all_sub_prompt_count"] = len(repairs)

    tokens = data.setdefault("tokens", {})
    for field in ("initial_input", "initial_output", "initial_total"):
        value = tokens.get(field)
        if value is not None and (type(value) is not int or value < 0):
            raise ValueError(f"tokens.{field} must be a non-negative integer or null")
    initial_tokens = number(tokens.get("initial_total"), "tokens.initial_total")
    if initial_tokens is not None:
        if tokens.get("initial_input") is None or tokens.get("initial_output") is None or initial_tokens != tokens["initial_input"] + tokens["initial_output"]:
            raise ValueError("initial token total requires matching input/output telemetry")
    for index, repair in enumerate(repairs):
        if repair.get("total_tokens") is not None and (type(repair["total_tokens"]) is not int or repair["total_tokens"] < 0):
            raise ValueError(f"repairs[{index}].total_tokens must be a non-negative integer or null")
    repair_values = [number(r.get("total_tokens"), "repair.total_tokens") for r in repairs]
    derived_tokens = {"all_repairs_total": None if any(v is None for v in repair_values) else sum(repair_values)}
    derived_tokens["whole_uc_total"] = None if initial_tokens is None or derived_tokens["all_repairs_total"] is None else initial_tokens + derived_tokens["all_repairs_total"]
    for field, calculated in derived_tokens.items():
        if mode == "check" and tokens.get(field) != calculated:
            raise ValueError(f"tokens.{field} does not match derived telemetry")
        tokens[field] = calculated
    observation = tokens.get("workflow_observation")
    workflow_fields = ("workflow_input", "workflow_output", "workflow_total", "workflow_tool_calls")
    if observation is not None:
        measurement_script = REPO_ROOT / ".codex/skills/measure-uc-workflow-tokens/scripts/measure_uc_tokens.py"
        spec = importlib.util.spec_from_file_location("uc_token_measurement", measurement_script)
        measurement = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(measurement)
        measurement.validate_observation(observation, data)
        if any(field not in tokens for field in workflow_fields):
            raise ValueError("workflow observation requires all four workflow aggregate fields")
    elif any(tokens.get(field) is not None for field in workflow_fields):
        raise ValueError("workflow token totals require inspectable workflow_observation")

    estimates = data.get("manual_estimates_minutes", [])
    values = [number(e.get("minutes"), "manual_estimates_minutes.minutes") for e in estimates]
    values = [v for v in values if v is not None]
    data["manual_estimate_median_minutes"] = statistics.median(values) if len(values) >= 3 else None
    data["manual_estimate_mean_minutes"] = round(statistics.mean(values), 2) if len(values) >= 3 else None

    complexity = data.get("complexity", {})
    parts = complexity.get("components", {})
    if parts:
        for name, value in parts.items():
            if not isinstance(value, int) or value not in (0, 1, 2):
                raise ValueError(f"complexity.components.{name} must be 0, 1, or 2")
        score = sum(parts.values())
        complexity["score"] = score
        complexity["level"] = "Low" if score <= 4 else "Medium" if score <= 9 else "High"

    validate_ui_flow_assessment(data, run_complete, mode, source_revision)

    existing_calculation = data.get("metrics_calculation")
    if mode == "check" and (
        not isinstance(existing_calculation, dict) or existing_calculation.get("persisted") is not True
    ):
        raise ValueError("metrics calculation must be atomically persisted before --check")
    data["metrics_calculation"] = {
        "schema_version": 1,
        "calculator": ".codex/skills/audit-generation-metrics/scripts/calculate_metrics.py",
        "persisted": mode in {"write", "check"},
    }
    reject_reused_timing(path, data)
    warn_on_suspicious_historical_match(path, data)
    if mode == "write":
        atomic_write_json(path, data)
    print(json.dumps(data, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--write", action="store_true", help="atomically persist calculated fields")
    modes.add_argument("--check", action="store_true", help="require calculated fields already persisted")
    parser.add_argument("audit_json")
    args = parser.parse_args()
    mode = "write" if args.write else "check" if args.check else "preview"
    try:
        main(args.audit_json, mode)
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"audit error: {exc}")
