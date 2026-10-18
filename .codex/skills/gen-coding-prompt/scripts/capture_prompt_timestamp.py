#!/usr/bin/env python3
"""Emit one system timestamp bound to security-coding-prompt generation."""

import argparse
import json
from datetime import datetime


parser = argparse.ArgumentParser()
parser.add_argument("--uc-id", required=True)
parser.add_argument("--configuration-checksum", required=True)
parser.add_argument("--event", choices=("start", "end"), required=True)
args = parser.parse_args()

now = datetime.now().astimezone()
print(json.dumps({
    "uc_id": args.uc_id,
    "configuration_checksum": args.configuration_checksum,
    "phase": "security_coding_prompt_generation",
    "event": args.event,
    "at": now.isoformat(timespec="milliseconds"),
    "epoch_ms": round(now.timestamp() * 1000),
}))
