"""Freeze exact review-mapped UC-10 snapshots with verified read-only shared evidence."""
import json,hashlib,copy,os
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
root=Path('resource/figma-design-dataset'); ds=root/'2026-10-29-100ms-uc10-001'; ds.mkdir(exist_ok=False)
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat(); source=root/'2026-10-29-100ms-uc08-001'; old=json.loads((source/'manifest.json').read_text()); partial=root/'2026-10-26-100ms-all-001'; pm=json.loads((partial/'manifest.json').read_text()); inherited={}
# Validate frozen source in full before reuse.
for line in (source/'checksums.sha256').read_text().splitlines():
 h,p=line.split('  ',1);f=source/p;assert f.is_file() and sha(f)==h,p;inherited[os.path.relpath(f,ds)]=h
ids=old['collections']['6007:55138']['capture_node_ids']; needed=set(ids)
while True:
 prev=set(needed)
 for k in prev: needed.update(old['nodes'][k].get('asset_part_nodes',[]))
 if prev==needed:break
nodes={k:copy.deepcopy(old['nodes'][k]) for k in needed}
for n in nodes.values():
 for k in ['snapshot_dir','native_export_proof']:
  if n.get(k):n[k]=os.path.relpath(source/n[k],ds)
# The earlier all-product capture is partial at product level; these two snapshots are complete independently.
for k in ['6045:42131','6045:42142']:
 n=copy.deepcopy(pm['nodes'][k]);assert n['status']=='complete';q=partial/n['snapshot_dir'];expected={p:h for h,p in (line.split('  ',1) for line in (partial/'checksums.sha256').read_text().splitlines())}
 for f in q.rglob('*'):
  if f.is_file():
   rel=str(f.relative_to(partial));assert rel in expected and sha(f)==expected[rel],rel;inherited[os.path.relpath(f,ds)]=expected[rel]
 for a in json.loads((q/'asset-map.json').read_text()):
  f=partial/a['local_path'];assert sha(f)==a['sha256'];inherited[os.path.relpath(f,ds)]=a['sha256']
 assert all((q/f).is_file() for f in ['design-context.md','metadata.json','screenshot.png','export.png','asset-map.json','asset-export.json'])
 n['snapshot_dir']=os.path.relpath(q,ds);nodes[k]=n
mapping=Path('docs/00-context/FIGMA-LINK-REVIEW.md');(ds/'source-mapping.md').write_bytes(mapping.read_bytes())
collections={'6007:55138':copy.deepcopy(old['collections']['6007:55138']),'6012:273081':{'name':'Modal/Emoji Reactions','type':'canvas','metadata_artifact':'discovery/6012-273081.xml','capture_node_ids':['6045:42131','6045:42142'],'status':'complete'}}
collections['6007:55138']['metadata_artifact']=os.path.relpath(source/collections['6007:55138']['metadata_artifact'],ds)
(ds/'discovery').mkdir();(ds/'discovery/6012-273081.xml').write_bytes(Path('docs/02-construction/preparation/100ms-figma-discovery/6012-273081.xml').read_bytes())
uc='resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-10-send-an-emoji-reaction.md';required=ids+['6045:42131','6045:42142']
m={'dataset_id':ds.name,'dataset_version':ds.name,'product_specification':'100ms-video-conferencing-and-live-streaming','file_key':old['file_key'],'created_at':now,'frozen_at':now,'source_mapping':str(mapping),'source_mapping_checksum':'sha256:'+sha(mapping),'frozen_source_mapping':'source-mapping.md','overall_status':'complete','freeze_status':'frozen','collections':collections,'nodes':nodes,'use_cases':{'UC-10':{'source_artifact':uc,'source_checksum':'sha256:'+sha(uc),'source_collection_ids':list(collections),'node_id':required[0],'node_ids':required,'pending_node_ids':[],'status':'complete'}},'shared_capture_sources':[{'manifest':str(p/'manifest.json'),'manifest_checksum':'sha256:'+sha(p/'manifest.json'),'method':'Exact checksum-verified snapshot reuse without mutation; partial product status does not replace per-snapshot validation.'} for p in [source,partial]],'summary':{'required_snapshots':len(required),'complete_snapshots':len(required),'pending_snapshots':0,'validation_error_count':0},'validation':{'passed':True,'errors':[],'verified_inherited_files':len(inherited)},'live_access_verification':{'session_id':'41350a90-0624-4c17-976e-034abfc6bbfe','metadata_node':'6012:273081','design_context_node':'6045:42131','result':'Success; exact collection and frontier IDs verified after reconnect.'}}
write(ds/'manifest.json',m)
for f in ds.rglob('*'):
 if f.is_file():inherited[str(f.relative_to(ds))]=sha(f)
(ds/'checksums.sha256').write_text(''.join(h+'  '+p+'\n' for p,h in sorted(inherited.items())))
C=Path('docs/05-experiments/configurations/100ms-uc10-20261029-01.json');c=json.loads(C.read_text());u=c['use_cases'][0];u.update(figma_dataset_version=ds.name,figma_manifest=str(ds/'manifest.json'),figma_manifest_checksum='sha256:'+sha(ds/'manifest.json'));c.update(status='Confirmed',decided_at=now,pending_technical_prerequisites=[],approval_provenance={'source':'Standing researcher reuse instruction recorded in inherited UC-09 configuration','scope':'Reuse exact recorded settings and full-product design capture authorization; no approval of new prompt inferred.','recorded_at':now});write(C,c)
print(json.dumps({'dataset':str(ds),'required_snapshots':len(required),'verified_files':len(inherited),'configuration_status':c['status']}))
