"""Checkpoint incomplete capture truthfully; never activate or freeze it."""
import json,hashlib,re
from pathlib import Path
from datetime import datetime,timezone
D=Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001');p=D/'manifest.json';m=json.loads(p.read_text());now=datetime.now(timezone.utc).isoformat();u=m['use_cases']['UC-08'];tasks=[]
for cid in ['6007:55138','6012:52233']:
 for nid in m['collections'][cid]['capture_node_ids']:
  n=m['nodes'][nid];d=D/n['snapshot_dir'];context=d/'design-context.md';screenshot=d/'screenshot.png';export=d/n.get('export_file','export.png')
  asset_export=d/'asset-export.json'
  if asset_export.is_file():
   ae=json.loads(asset_export.read_text());n['svg_assets_truncated']=bool(ae.get('svgAssetsTruncated'));n['raw_images_truncated']=bool(ae.get('rawImagesTruncated'))
  n['context_captured']=context.is_file() and bool(context.stat().st_size);n['screenshot_captured']=screenshot.is_file() and bool(screenshot.stat().st_size);n['export_captured']=export.is_file() and bool(export.stat().st_size)
  n['context_sparse']=not bool(re.search(r'(export default|export function|function \w+\(|return \()',context.read_text())) if n['context_captured'] else True
  n['asset_capture_complete']=n['export_captured'] and (n.get('native_svg_subtree_complete',False) or (not n.get('svg_assets_truncated',False) and not n.get('raw_images_truncated',False)))
  n['status']='complete' if n['context_captured'] and n['screenshot_captured'] and not n['context_sparse'] and n['asset_capture_complete'] else 'pending-rate-limit'
  for kind,missing in [('context',not n['context_captured'] or n['context_sparse']),('screenshot',not n['screenshot_captured']),('assets',not n['export_captured']),('resolve-asset-truncation',n['export_captured'] and not n['asset_capture_complete'])]:
   if missing:tasks.append({'node_id':nid,'collection_id':cid,'kind':kind})
 m['collections'][cid]['status']='complete' if all(m['nodes'][n]['status']=='complete' for n in m['collections'][cid]['capture_node_ids']) else 'pending-rate-limit'
u['pending_node_ids']=[n for n in u['node_ids'] if m['nodes'][n]['status']!='complete'];u['status']='pending-rate-limit';m.update(overall_status='pending-rate-limit',freeze_status='not-frozen',updated_at=now)
m['summary']={'required_snapshots':len(u['node_ids']),'complete_snapshots':len(u['node_ids'])-len(u['pending_node_ids']),'pending_snapshots':len(u['pending_node_ids']),'pending_capture_operations':len(tasks),'contexts_persisted':sum(bool(m['nodes'][n].get('context_captured')) for n in u['node_ids']),'exports_persisted':sum(bool(m['nodes'][n].get('export_captured')) for n in u['node_ids'])}
m['capture_blocker']={'type':'provider-rate-limit','account':'Primary','provider_message':"You've reached the Figma MCP tool call limit on the Education plan.",'verified_plan':{'tier':'student','seat':'Full'},'source_mutated':False,'dataset_activated':False,'reset_time':'not supplied by provider'}
m['validation']={'passed':False,'reason':'Missing capture operations and unresolved asset truncation; checksum validity does not imply complete capture.'}
(D/'pending-tasks.json').write_text(json.dumps(tasks,indent=2)+'\n');p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
for f in D.rglob('.download-*'):f.unlink()
(D/'checksums.sha256').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(D))+'\n' for f in sorted(D.rglob('*')) if f.is_file() and f.name!='checksums.sha256'))
prep=Path('docs/02-construction/implementation/UC-08/preparation.json');v=json.loads(prep.read_text());v.update(status='BlockedFigmaRateLimit',updated_at=now,current_step='Complete Figma dataset before security coding prompt generation',next_action='Resume only pending captures after Figma MCP quota is available. Reuse confirmed configuration and Docker authorization; do not activate source run until full dataset and approved prompt are available.')
v['figma'].update(staging_dataset=str(D/'manifest.json'),dataset_activated=False,capture_status='pending-rate-limit',capture_summary=m['summary'],pending_capture_operations=str(D/'pending-tasks.json'),rate_limit=m['capture_blocker']);v['figma'].setdefault('connection_rechecks',[]).append({'recorded_at':now,'account':'Primary','result':'capture-progress-then-provider-rate-limit','session_id':v['figma']['active_session_id'],'authentication_succeeded':True,'capture_complete':False})
prep.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n');print(json.dumps(m['summary']))
