"""Checkpoint an incomplete capture without declaring it generation-ready."""
import hashlib,json,re
from pathlib import Path
from datetime import datetime,timezone
D=Path("resource/figma-design-dataset/2026-10-28-100ms-uc03-001")
p=D/"manifest.json";m=json.loads(p.read_text());roots=m["use_cases"]["UC-03"]["node_ids"];now=datetime.now(timezone.utc).isoformat()
assert m.get("freeze_status")!="frozen"
assert not list(D.glob(".incoming-*")), "Persist received responses before checkpoint"
errors=[]
for f in D.rglob("asset-map.json"):
 for a in json.loads(f.read_text()):
  asset=D/a["local_path"]
  if not asset.is_file() or not asset.stat().st_size or hashlib.sha256(asset.read_bytes()).hexdigest()!=a["sha256"]: errors.append({"asset_map":str(f),"asset":a["local_path"]})
for f in D.rglob("design-context.md"):
 if re.search(r"https://(?:www\.)?figma.com/api/mcp/asset/[a-zA-Z0-9-]+",f.read_text()):errors.append({"temporary_asset_url":str(f)})
summary={"required_snapshots":len(roots),"contexts_persisted":sum(bool(m["nodes"][n].get("context_captured")) for n in roots),"screenshots_persisted":sum(bool(m["nodes"][n].get("screenshot_captured")) for n in roots),"exports_persisted":sum(bool(m["nodes"][n].get("export_captured")) for n in roots),"complete_snapshots":sum(m["nodes"][n]["status"]=="complete" for n in roots),"truncated_snapshot_exports":sum(bool(m["nodes"][n].get("svg_assets_truncated") or m["nodes"][n].get("raw_images_truncated")) for n in roots),"pending_asset_parts":sum(x.get("capture_role")=="asset-part" and not x.get("export_captured") for x in m["nodes"].values())}
blocker={"status":"pending-rate-limit","operation":"download_assets","node_id":"6007:87312","additional_failed_node_ids":["6007:87333","6007:87178"],"provider_message":"Figma MCP tool call limit reached on Education plan.","connection":"Primary","session_id":"19d27fc1-577e-4fea-a79b-b3b10bada3f9","next_action":"Resume only the reconciled pending-tasks.json after MCP capacity is available. No prompt/source generation from partial evidence."}
m.update(overall_status="pending-rate-limit",freeze_status="unfrozen",updated_at=now,summary=summary,capture_blocker=blocker)
m["use_cases"]["UC-03"].update(status="pending-rate-limit",pending_node_ids=[n for n in roots if m["nodes"][n]["status"]!="complete"])
for c in m["collections"].values():c["status"]="partial-content"
m["validation"]={"checkpoint_only":True,"existing_local_assets_valid":not errors,"errors":errors,"complete_dataset":False}
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
tasks=[{"node_id":n,"kind":kind} for n in roots for kind,flag in [("context","context_captured"),("assets","export_captured")] if not m["nodes"][n].get(flag)]
tasks += [{"node_id":n,"kind":"assets","capture_role":"asset-part"} for n,x in m["nodes"].items() if x.get("capture_role")=="asset-part" and not x.get("export_captured")]
(D/"pending-tasks.json").write_text(json.dumps(tasks,indent=2)+"\n")
(D/"checksums.sha256").write_text("".join(hashlib.sha256(f.read_bytes()).hexdigest()+"  "+str(f.relative_to(D))+"\n" for f in sorted(D.rglob("*")) if f.is_file() and f.name!="checksums.sha256"))
r=Path("docs/02-construction/implementation/UC-03/workflow-readiness.json");d=json.loads(r.read_text());d.update(checked_at=now,status="blocked-figma-mcp-rate-limit");d["figma"].update(resolver_status="pending-rate-limit",integrity_ok=not errors,manifest=str(p),summary=summary,reason="Primary connection resumed export capture; the provider then enforced the Education MCP tool-call limit during asset-part capture.",blocker=blocker["provider_message"]+" Nodes 6007:87312, 6007:87333 and 6007:87178.");d["next_action"]="Restore Figma MCP capture capacity, then resume pending-tasks.json for the explicitly activated dataset; complete missing exports and truncated descendant assets before Draft prompt generation. No new researcher configuration decisions are pending.";r.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"status":m["overall_status"],"summary":summary,"validation_errors":errors}))
