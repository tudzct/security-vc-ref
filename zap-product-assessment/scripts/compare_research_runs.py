#!/usr/bin/env python3
from pathlib import Path
import argparse,json,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
from zap_assessment.research import write_json
from zap_assessment.research_comparison import compare_runs
p=argparse.ArgumentParser(description='Compare same-build research runs without claiming remediation.')
p.add_argument('--before',required=True,type=Path);p.add_argument('--after',required=True,type=Path);p.add_argument('--output',required=True,type=Path)
p.add_argument('--image-equivalence',type=Path,help='Explicit local Docker filesystem/config equivalence evidence for differing build metadata IDs')
a=p.parse_args()
if a.output.exists():p.error('output already exists')
r=compare_runs(a.before,a.after,a.image_equivalence);write_json(a.output,r);print(r['decision'])
raise SystemExit(0 if r['decision']=='repeatability-compatible' else 1)
