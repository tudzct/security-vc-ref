import importlib.util
from pathlib import Path
import json,re
s=importlib.util.spec_from_file_location("capture_ingest",Path(__file__).with_name("ingest_capture.py"))
m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
failures=[]
for f in sorted(m.DS.glob(".incoming-*.json")):
 data=json.loads(f.read_text())
 match=re.fullmatch(r"\.incoming-(\d+)-(\d+)-(context|assets)\.json",f.name)
 if "capture_node_id" in data: nid,kind=data.pop("capture_node_id"),data.pop("capture_kind")
 elif match: nid,kind=match[1]+":"+match[2],match[3]
 else: continue
 f.write_text(json.dumps(data))
 try: m.ingest(nid,kind,f)
 except Exception as e:
  failures.append({"node_id":nid,"kind":kind,"error":str(e),"next_action":"Request fresh export after MCP access returns; no completeness claim."})
  f.unlink(missing_ok=True)
  print(json.dumps(failures[-1]),flush=True)
if failures:
 record=m.DS/"download-failures.json"
 previous=json.loads(record.read_text()) if record.exists() else []
 record.write_text(json.dumps(previous+failures,indent=2)+"\n")
