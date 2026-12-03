"""Calculate a disclosed partial count from the existing run and retained smoke.

This is not the canonical full-flow metric: the 26-row inventory is incomplete.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[4]
run = json.loads((root / "docs/05-experiments/UC-001/RUN-UC001-001.json").read_text(encoding="utf-8"))
rows = run["ui_flow_assessment"]["flow"]["checkpoints"]
updates = {
    "main-trigger-sign-up": "visual-sign-up/visual-runtime.png",
    "main-ui-transition": "visual-verify/visual-runtime.png",
    "main-sign-in-message": "visual-verify/success-runtime.png",
}
for row in rows:
    if row["id"] in updates and row["status"] == "not_evaluable":
        row["status"] = "satisfied"
        row["partial_evidence"] = updates[row["id"]]
counts = {status: sum(row["status"] == status for row in rows) for status in ("satisfied", "unsatisfied", "not_evaluable")}
denominator = counts["satisfied"] + counts["unsatisfied"]
output = {
    "run_id": "RUN-UC001-001",
    "status": "partial_noncanonical",
    "counts": counts,
    "evaluable": denominator,
    "partial_percent": round(100 * counts["satisfied"] / denominator, 2),
    "added_evidence": updates,
    "limitation": "26 coarse checkpoints do not cover the complete UC. Three browser observations supplement the older vector. Current backend application files match a current-source build; unobserved behaviors remain unverified. This is not the final flow accuracy.",
}
destination = Path(__file__).with_name("partial-flow.json")
destination.write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(json.dumps(output, ensure_ascii=False))
