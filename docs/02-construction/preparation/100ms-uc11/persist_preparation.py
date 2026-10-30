"""Preserve partial UC-11 design evidence without activating generation gates."""
import base64, copy, hashlib, json, os, re
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
D=Path('resource/figma-design-dataset/2026-10-29-100ms-uc11-001')
I=Path('docs/02-construction/implementation/UC-11')
P=Path('docs/02-construction/preparation/100ms-uc11')
now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,v):Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
m=json.loads((D/'manifest.json').read_text()); inherited={};sources=[]
def reuse(source,ids):
 old=json.loads((source/'manifest.json').read_text())
 expected={p:h for h,p in (line.split('  ',1) for line in (source/'checksums.sha256').read_text().splitlines())}
 need=set(ids)
 while True:
  before=set(need)
  for k in before:
   if not old['nodes'][k].get('native_svg_subtree_complete'):need.update(old['nodes'][k].get('asset_part_nodes',[]))
  if need==before:break
 for k in need:
  n=copy.deepcopy(old['nodes'][k]);assert n['status']=='complete',k
  q=source/n['snapshot_dir']
  owner=next(x for x in q.resolve().parents if (x/'checksums.sha256').is_file())
  if owner != source.resolve():
   ref=next(x for x in old['shared_capture_sources'] if Path(x['manifest']).resolve()==owner/'manifest.json')
   assert ref['manifest_checksum']=='sha256:'+sha(owner/'manifest.json')
  owner_expected={p:h for h,p in (line.split('  ',1) for line in (owner/'checksums.sha256').read_text().splitlines())}
  files=[f for f in q.rglob('*') if f.is_file()]
  files += [owner/a['local_path'] for a in json.loads((q/'asset-map.json').read_text())]
  for f in files:
   rel=os.path.relpath(f,owner);assert rel in owner_expected and sha(f)==owner_expected[rel],rel
   inherited[os.path.relpath(f,D)]=owner_expected[rel]
  for key in ['snapshot_dir','native_export_proof','raw_image_inventory_proof']:
   if n.get(key):n[key]=os.path.relpath(source/n[key],D)
  m['nodes'][k]=n
 sources.append({'manifest':str(source/'manifest.json'),'manifest_checksum':'sha256:'+sha(source/'manifest.json'),'method':'Selected complete snapshots and asset files individually checksum-verified; frozen source unchanged.'})
 return old
S=Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001')
old=json.loads((S/'manifest.json').read_text());collections=['6007:86770','6007:55138','6012:52233'];required=[]
for c in collections:required.extend(old['collections'][c]['capture_node_ids'])
reuse(S,required)
for c in collections:
 v=copy.deepcopy(old['collections'][c]);v['metadata_artifact']=os.path.relpath(S/v['metadata_artifact'],D);m['collections'][c]=v
layout=m['collections']['6007:77656']['capture_node_ids'];allp=Path('resource/figma-design-dataset/2026-10-26-100ms-all-001');am=json.loads((allp/'manifest.json').read_text());reused=[k for k in layout if am.get('nodes',{}).get(k,{}).get('status')=='complete'];reuse(allp,reused)
# Retain received contexts and screenshots even where asset ingestion failed.
# Remove transient download URLs from retained evidence; their SHA-256 identifiers suffice for missing-resource accounting.
for f in sorted(P.glob('incoming-*.json')):
 r=json.loads(f.read_text());node_id=f.name.split('incoming-')[1].rsplit('-',1)[0].replace('-',':');kind=f.stem.rsplit('-',1)[1];n=m['nodes'][node_id];q=D/n['snapshot_dir'];q.mkdir(parents=True,exist_ok=True)
 text='\n\n'.join(c['text'] for c in r.get('content',[]) if c['type']=='text');urls=set(re.findall(r'https://[^\s"\'<>`\\)]+',text));missing=[]
 for u in urls:
  if '/api/mcp/asset/' in u:
   h=hashlib.sha256(u.encode()).hexdigest();missing.append(h);text=text.replace(u,'<unavailable-asset-sha256:'+h+'>')
 if kind=='context':
  (q/'design-context.md').write_text(text+'\n')
  for c in r.get('content',[]):
   if c['type']=='image':(q/'screenshot.png').write_bytes(base64.b64decode(c['data']));break
  n.update(context_captured=True,screenshot_captured=(q/'screenshot.png').is_file(),context_sparse=False)
 else:(q/'asset-export-incomplete.json').write_text(text+'\n')
 write(q/('unresolved-'+kind+'-assets.json'),{'source_identifiers':sorted(missing),'reason':'Download returns HTTP 202 with zero bytes and x-amzn-waf-action=challenge.'})
 n['status']='partial-content';n['asset_capture_complete']=False
 write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=node_id,status='partial-content',captured_at=now))
 f.unlink()
# Keep the full required frontier and no unfulfilled asset child as falsely complete.
required+=layout
u=m['use_cases']['UC-11'];u.update(node_id=required[0],node_ids=required,pending_node_ids=[k for k in required if m['nodes'][k]['status']!='complete'],status='partial-content')
for k in layout:
 if m['nodes'][k]['status']!='complete':m['nodes'][k]['asset_capture_complete']=False
m['source_mapping']='docs/00-context/FIGMA-LINK-REVIEW.md';m['source_mapping_checksum']='sha256:'+sha(m['source_mapping']);(D/'source-mapping.md').write_bytes(Path(m['source_mapping']).read_bytes());m['frozen_source_mapping']='source-mapping.md'
m.update(overall_status='partial-content',freeze_status='unfrozen',updated_at=now,shared_capture_sources=sources,capture_blocker={'layer':'Figma asset endpoint','status':'HTTP 202','content_length':0,'header':'x-amzn-waf-action: challenge','native_export_attempt':'Five-node read-only native export exceeded the 48000-byte tool return limit; no native result persisted and no canvas edits occurred.','next_action':'Restore normal asset download access, resume missing snapshots and individual bounded native exports, then validate all checksums before freezing/activation.'})
m['summary']={'required_snapshots':len(required),'complete_snapshots':len(required)-len(u['pending_node_ids']),'pending_snapshots':len(u['pending_node_ids']),'verified_inherited_files':len(inherited)}
write(D/'manifest.json',m)
for f in D.rglob('*'):
 if f.is_file() and f.name!='checksums.sha256' and not f.name.startswith('.download-'):inherited[str(f.relative_to(D))]=sha(f)
(D/'checksums.sha256').write_text(''.join(h+'  '+p+'\n' for p,h in sorted(inherited.items())))
p=json.loads((I/'preparation.json').read_text());p.update(status='Blocked',updated_at=now,design={'authority':m['source_mapping'],'candidate_dataset_version':D.name,'dataset_activated':False,'manifest':str(D/'manifest.json'),'summary':m['summary'],'pending_snapshot_ids':u['pending_node_ids'],'blocker':m['capture_blocker']},security_scope_activation_created=False,prompt_generation_started=False,source_generation_started=False,run_activated=False,source_mutated=False,next_action=m['capture_blocker']['next_action']);write(I/'preparation.json',p)
C=Path(p['configuration_artifact']);c=json.loads(C.read_text());c.update(pending_technical_prerequisites=['Figma asset endpoint WAF challenge prevents complete offline capture.','Resolve content/media adapter feasibility before prompt generation.','Review low available disk capacity before completing capture or Docker image builds.']);write(C,c)
print(json.dumps(m['summary']))
