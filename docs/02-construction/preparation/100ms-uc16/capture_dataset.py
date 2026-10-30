"""Freeze the approved UC-16 shared collections after fresh plugin equivalence."""
import copy,hashlib,json,os,pathlib,shutil,datetime,xml.etree.ElementTree as ET
P=pathlib.Path('docs/02-construction/preparation/100ms-uc16');D=pathlib.Path('resource/figma-design-dataset/2026-10-30-100ms-uc16-001');S=D.parent/'2026-10-29-100ms-uc08-001'
sha=lambda p:hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
now=lambda:datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat()
write=lambda p,v:pathlib.Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def tree(e):return e.tag,sorted(e.attrib.items()),[tree(x) for x in e]
assert not D.exists(),'Never overwrite a dataset'
m0=json.loads((S/'manifest.json').read_text());assert m0['freeze_status']=='frozen'
checks={}
for line in (S/'checksums.sha256').read_text().splitlines():
 h,rel=line.split('  ',1);p=S/rel;assert sha(p)==h,p;checks[os.path.relpath(p.resolve(),D.resolve())]=h
checks[os.path.relpath((S/'manifest.json').resolve(),D.resolve())]=sha(S/'manifest.json')
roots=['6007:55138','6012:90506','6012:52233']
for k in roots:assert tree(ET.parse(P/'discovery'/(k.replace(':','-')+'.xml')).getroot())==tree(ET.parse(S/m0['collections'][k]['metadata_artifact']).getroot()),k
D.mkdir();(D/'assets').mkdir();shutil.copytree(P/'discovery',D/'discovery')
m={'dataset_id':D.name,'dataset_version':D.name,'capture_schema_version':'1.0','product_specification':'100ms-video-conferencing-and-live-streaming','overall_status':'complete','freeze_status':'frozen','created_at':now(),'frozen_at':now(),'source_mapping':'docs/00-context/FIGMA-LINK-REVIEW.md','nodes':{},'collections':{},'shared_capture_sources':[],'use_cases':{}}
for k in roots:
 c=copy.deepcopy(m0['collections'][k]);c['metadata_artifact']='discovery/'+k.replace(':','-')+'.xml';m['collections'][k]=c
 m['shared_capture_sources'].append({'manifest':str(S/'manifest.json'),'manifest_checksum':'sha256:'+sha(S/'manifest.json'),'collection_id':k,'method':'Fresh official plugin metadata recursively equals the explicitly selected frozen shared collection; donor full checksum closure verified.','metadata_equivalence_verified_at':now()})
 for nid in c['capture_node_ids']:
  n=copy.deepcopy(m0['nodes'][nid]);assert n['status']=='complete' and n['asset_capture_complete']
  for field in ['snapshot_dir','native_export_proof','raw_image_inventory_proof']:
   if field in n:n[field]=os.path.relpath((S/n[field]).resolve(),D.resolve())
  folder=D/n['snapshot_dir']
  for f in ['design-context.md','metadata.json','screenshot.png','asset-map.json',n.get('export_file','export.png')]:assert (folder/f).is_file() and (folder/f).stat().st_size
  assert 'https://www.figma.com/api/mcp/asset/' not in (folder/'design-context.md').read_text()
  n['shared_source_manifest']=str(S/'manifest.json');m['nodes'][nid]=n
m['use_cases']['UC-16']={'status':'complete','node_ids':list(m['nodes']),'source_collection_ids':roots,'pending_node_ids':[]}
N=len(m['nodes']);assert N==254
mapping=pathlib.Path(m['source_mapping']);lines=[]
for line in mapping.read_text().splitlines():
 if line.startswith('| UC-16 |') and '4O4gyQ5vpsoBaQ5qvIDAIx' in line:
  cells=line.split('|');cells[-2]=' Complete offline dataset `'+D.name+'`; all 254 verified shared frontier snapshots retained ';line='|'.join(cells)
 lines.append(line)
mapping.write_text('\n'.join(lines)+'\n');shutil.copy2(mapping,D/'source-mapping.md')
m.update(frozen_source_mapping='source-mapping.md',source_mapping_checksum='sha256:'+sha(mapping),summary={'required_snapshots':N,'complete_snapshots':N,'pending_snapshots':0,'verified_shared_snapshots':N,'new_snapshots':0},validation={'passed':True,'method':'Fresh exact recursive XML equivalence of all three collections; pinned complete donor checksum closure; required node files and offline contexts verified.'})
write(D/'manifest.json',m)
for p in D.rglob('*'):
 if p.is_file():checks[str(p.relative_to(D))]=sha(p)
(D/'checksums.sha256').write_text(''.join(h+'  '+rel+'\n' for rel,h in sorted(checks.items())))
write(P/'dataset-finalization.json',{'status':'complete','manifest':str(D/'manifest.json'),'manifest_checksum':'sha256:'+sha(D/'manifest.json'),'summary':m['summary'],'verified_files':len(checks),'source_mutated':False})
C=pathlib.Path('docs/05-experiments/configurations/100ms-uc16-20261030-01.json');c=json.loads(C.read_text());c['use_cases'][0].update(dataset_activated=True,figma_dataset_version=D.name,figma_manifest=str(D/'manifest.json'),figma_manifest_checksum='sha256:'+sha(D/'manifest.json'));c['dataset_activation_provenance'].update(status='activated',activated_at=now(),integrity_verified=True,manifest_checksum='sha256:'+sha(D/'manifest.json'));c['pending_technical_prerequisites']=['Resolve recording-provider feasibility and current Docker capacity before prompt approval.'];write(C,c)
write(P/'dataset-capture-state.json',{'uc_id':'UC-16','status':'complete','recorded_at':now(),'dataset_version':D.name,'manifest':str(D/'manifest.json'),'previous_blocker':'Figma reauthentication resolved; all three official metadata calls succeeded.','dataset_activated':True,'source_run_activated':False})
print(json.dumps(m['summary']))
