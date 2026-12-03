"""Derive the explicitly noncanonical, researcher-authorized observed-sample scores."""
import json
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

directory = Path(__file__).resolve().parent
assessment = json.loads((directory / "alternative-assessment.json").read_text(encoding="utf-8"))
partial = json.loads((directory / assessment["flow_evidence"]).read_text(encoding="utf-8"))
if sum(group["weight"] for group in assessment["ui_groups"]) != 100:
    raise ValueError("UI weights must total 100")
total = Decimal(0)
groups = []
for group in assessment["ui_groups"]:
    items = group["items"]
    if not items or any(type(item["passed"]) is not bool for item in items):
        raise ValueError("Each criterion needs a boolean result")
    passed = sum(item["passed"] for item in items)
    total += Decimal(group["weight"]) * Decimal(passed) / Decimal(len(items))
    groups.append({"id": group["id"], "passed": passed, "observed": len(items), "weight": group["weight"]})
counts = partial["counts"]
flow = Decimal(100) * Decimal(counts["satisfied"]) / Decimal(counts["satisfied"] + counts["unsatisfied"])
round2 = lambda value: float(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
result = {"run_id": assessment["run_id"], "protocol_conformance": False, "ui_percent": round2(total), "flow_percent": round2(flow), "ui_groups": groups, "flow_counts": counts, "limitations": assessment["limitations"]}
(directory / "alternative-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, ensure_ascii=False))
