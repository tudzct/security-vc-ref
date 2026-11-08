#!/usr/bin/env python3
"""Validate and calculate deterministic RQ3 generation audit metrics.

RQ3 isolates the security resource: source generation and every repair are
security-blind, and the frozen SRs are assessed once, after the repair loop closes.
"""

import argparse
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
RQ3_FORBIDDEN_FIELDS = ("first_pass_security", "scoring_rules_version", "residual_risk_acceptances")
RQ3_REPAIR_CATEGORIES = {"technical", "ui", "flow"}
RQ3_REPAIR_TRIGGERS = {"syntax", "compile", "lint", "runtime", "ui_review", "flow_review"}


def reject_security_feedback(data):
    """RQ3 has no first-pass security snapshot, exclusions or security-driven repair."""
    for field in RQ3_FORBIDDEN_FIELDS:
        if field in data:
            raise ValueError(f"{field} is not part of the RQ3 isolated post-generation assessment")
    if "exclusions" in data.get("security", {}):
        raise ValueError("security.exclusions is not part of RQ3; the frozen denominator is kept")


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
        activation_field = "run_activation" if gate_version == 3 else "run_projection"
        for field in ("configuration_id", "comparison_group_id", "researcher_id", "artifact", activation_field):
            required_text(configuration.get(field), f"experiment_configuration.{field}")
        checksum = required_text(configuration.get("checksum"), "experiment_configuration.checksum")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", checksum.lower()) is None:
            raise ValueError("experiment_configuration.checksum must be a complete SHA-256 checksum")
        run_id = required_text(data.get("run_id"), "run_id")
        if run_id not in configuration[activation_field]:
            raise ValueError(f"experiment_configuration.{activation_field} must identify run_id")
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
    reject_security_feedback(data)
    source_revision = security.get("source_revision")
    if run_complete:
        source_revision = required_text(source_revision, "security.source_revision")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", source_revision.lower()) is None:
            raise ValueError("security.source_revision must be a complete SHA-256 checksum")
        final_source_hash = required_text(data.get("final_source_hash"), "final_source_hash")
        if re.fullmatch(r"sha256:[0-9a-f]{64}", final_source_hash.lower()) is None:
            raise ValueError("final_source_hash must be a complete SHA-256 checksum")
        if source_revision.lower() != final_source_hash.lower():
            raise ValueError("security.source_revision must equal final_source_hash: RQ3 assesses only the terminal source")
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
        if not isinstance(frozen_sec_ids, list) or len(frozen_sec_ids) != security_total or set(frozen_sec_ids) != seen_sec_ids:
            raise ValueError("security.requirements SEC IDs must exactly match security.frozen_sec_ids")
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
    allowed_repair_categories = RQ3_REPAIR_CATEGORIES
    allowed_repair_triggers = RQ3_REPAIR_TRIGGERS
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
        if any(value.startswith(("SR-", "SEC-", "CWE-")) for value in requirement_ids):
            raise ValueError(f"repairs[{index}] must not reference security-resource IDs in RQ3")
        for field in ("source_revision_before", "source_revision_after", "evidence_before", "evidence_after"):
            required_text(repair.get(field), f"repairs[{index}].{field}")
        files_changed = repair.get("files_changed")
        if not isinstance(files_changed, list) or any(not isinstance(value, str) or not value.strip() for value in files_changed):
            raise ValueError(f"repairs[{index}].files_changed must be an array of non-empty strings")
        if repair.get("status") not in {"resolved", "unresolved", "blocked"}:
            raise ValueError(f"repairs[{index}].status is invalid")
        if repair.get("timing_method") != "system_timestamp_delta":
            raise ValueError(f"repairs[{index}].timing_method must be system_timestamp_delta")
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
        raw_duration = round((repair_end_ms - repair_start_ms) / 1000, 3)
        exclusions = repair.get("excluded_wait_intervals", [])
        if not isinstance(exclusions, list):
            raise ValueError(f"repairs[{index}].excluded_wait_intervals must be an array")
        excluded_seconds = 0.0
        previous_exclusion_end_ms = repair_start_ms
        for exclusion_index, exclusion in enumerate(exclusions):
            exclusion_field = f"repairs[{index}].excluded_wait_intervals[{exclusion_index}]"
            if not isinstance(exclusion, dict):
                raise ValueError(f"{exclusion_field} must be an object")
            exclusion_start_ms = timestamp_pair(
                exclusion.get("started_at"), exclusion.get("started_epoch_ms"), f"{exclusion_field}.start"
            )
            exclusion_end_ms = timestamp_pair(
                exclusion.get("ended_at"), exclusion.get("ended_epoch_ms"), f"{exclusion_field}.end"
            )
            if exclusion_start_ms < repair_start_ms or exclusion_end_ms > repair_end_ms:
                raise ValueError(f"{exclusion_field} must be contained within the repair interval")
            if exclusion_end_ms <= exclusion_start_ms:
                raise ValueError(f"{exclusion_field} end must follow start")
            if exclusion_start_ms < previous_exclusion_end_ms:
                raise ValueError(f"{exclusion_field} overlaps or is out of order")
            reason = required_text(exclusion.get("reason"), f"{exclusion_field}.reason")
            if reason not in {"researcher_waiting", "tool_or_service_unavailable"}:
                raise ValueError(f"{exclusion_field}.reason is invalid")
            required_text(exclusion.get("evidence"), f"{exclusion_field}.evidence")
            exclusion_duration = round((exclusion_end_ms - exclusion_start_ms) / 1000, 3)
            supplied_exclusion_duration = number(
                exclusion.get("duration_seconds"), f"{exclusion_field}.duration_seconds"
            )
            if supplied_exclusion_duration is not None and abs(supplied_exclusion_duration - exclusion_duration) > 0.001:
                raise ValueError(f"{exclusion_field}.duration_seconds must equal its timestamp delta")
            exclusion["duration_seconds"] = exclusion_duration
            excluded_seconds = round(excluded_seconds + exclusion_duration, 3)
            previous_exclusion_end_ms = exclusion_end_ms
        duration = round(raw_duration - excluded_seconds, 3)
        if duration < 0:
            raise ValueError(f"repairs[{index}] excluded wait exceeds raw duration")
        supplied_raw_duration = number(repair.get("raw_duration_seconds"), f"repairs[{index}].raw_duration_seconds")
        if supplied_raw_duration is not None and abs(supplied_raw_duration - raw_duration) > 0.001:
            raise ValueError(f"repairs[{index}].raw_duration_seconds must equal the system timestamp delta")
        repair["raw_duration_seconds"] = raw_duration
        repair["excluded_wait_seconds"] = excluded_seconds
        supplied_duration = number(repair.get("duration_seconds"), f"repairs[{index}].duration_seconds")
        if supplied_duration is not None and abs(supplied_duration - duration) > 0.001:
            raise ValueError(f"repairs[{index}].duration_seconds must equal raw duration minus validated wait exclusions")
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
    if number(data.get("security_repair_sub_prompt_count"), "security_repair_sub_prompt_count") not in (None, 0):
        raise ValueError("RQ3 prohibits security repair sub-prompts")
    if number(timing.get("security_repairs"), "timing_seconds.security_repairs") not in (None, 0):
        raise ValueError("RQ3 prohibits security repair duration")
    timing["security_repairs"] = 0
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
    data["security_repair_sub_prompt_count"] = 0
    data["all_sub_prompt_count"] = len(repairs)

    tokens = data.setdefault("tokens", {})
    initial_tokens = number(tokens.get("initial_total"), "tokens.initial_total")
    repair_values = [number(r.get("total_tokens"), "repair.total_tokens") for r in repairs]
    tokens["all_repairs_total"] = None if any(v is None for v in repair_values) else sum(repair_values)
    tokens["whole_uc_total"] = None if initial_tokens is None or tokens["all_repairs_total"] is None else initial_tokens + tokens["all_repairs_total"]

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

    for field in ("ui_accuracy_percent", "flow_accuracy_percent"):
        value = data.get(field)
        if value is not None and (not isinstance(value, (int, float)) or not 0 <= value <= 100):
            raise ValueError(f"{field} must be between 0 and 100 or null")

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
