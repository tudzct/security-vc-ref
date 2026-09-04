#!/usr/bin/env python3
"""Emit one local system instant, optionally bound to one UC/run/phase event."""

import argparse
import json
from datetime import datetime


parser = argparse.ArgumentParser()
parser.add_argument("--uc-id")
parser.add_argument("--run-id")
parser.add_argument("--phase")
parser.add_argument("--event", choices=("start", "end"))
parser.add_argument("--source-revision")
args = parser.parse_args()
identity_values = (args.uc_id, args.run_id, args.phase, args.event, args.source_revision)
if any(identity_values) and not all(identity_values):
    parser.error("UC/run/phase/event/source-revision must be supplied together")

now = datetime.now().astimezone()
result = {
    "at": now.isoformat(timespec="milliseconds"),
    "epoch_ms": round(now.timestamp() * 1000),
}
if all(identity_values):
    result.update({
        "uc_id": args.uc_id,
        "run_id": args.run_id,
        "phase": args.phase,
        "event": args.event,
        "source_revision": args.source_revision,
    })
print(json.dumps(result))
