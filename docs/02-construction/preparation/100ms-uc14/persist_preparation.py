"""Persist resumable UC-14 preparation after the explicit Figma rate-limit response."""
import base64, copy, hashlib, json, os, re, subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
P=Path('docs/02-construction/preparation/100ms-uc14')
I=Path('docs/02-construction/implementation/UC-14');I.mkdir(parents=True,exist_ok=True)
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc14-001')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
plan=json.loads((D/'capture-plan.json').read_text())
state=json.loads((D/'capture-state.json').read_text())
nodes=state['nodes'];errors=list(state.get('errors',[]));inherited={};sources=[]
pattern=r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+'
# Preserve contexts/screenshots already received. Rate-limited captures remain explicitly incomplete.
attrs={};collections={}
for f in (D/'discovery').glob('*.xml'):
 root=ET.parse(f).getroot();required=[]
 for e in root.iter():
  if 'id' in e.attrib:attrs[e.attrib['id']]=dict(e.attrib,type=e.tag)
 for section in root:
  required.extend(e.attrib['id'] for e in (list(section) if section.tag=='section' else [section]) if e.tag!='slice')
 collections[root.attrib['id']]={'name':root.attrib['name'],'type':root.tag,'capture_node_ids':required,'metadata_artifact':str(f.relative_to(D)),'status':'pending-rate-limit'}
for f in sorted(P.glob('incoming-*-context.json')):
 nid=f.name.removeprefix('incoming-').removesuffix('-context.json').replace('-',':')
 c=json.loads(f.read_text());af=P/('incoming-'+nid.replace(':','-')+'-assets.json')
 a=json.loads(af.read_text()) if af.exists() else None
 if c.get('isError'):
  errors.append({'node_id':nid,'tool':'get_design_context','error':'\n'.join(x.get('text','') for x in c.get('content',[]))})
 else:
  q=D/'nodes'/nid.replace(':','-');q.mkdir(parents=True,exist_ok=True)
  texts=[x['text'] for x in c['content'] if x['type']=='text'];text='\n\n'.join(texts)
  urls=set(re.findall(pattern,text));missing=[]
  for url in sorted(urls,key=len,reverse=True):
   h=hashlib.sha256(url.encode()).hexdigest();text=text.replace(url,'<pending-figma-asset-sha256:'+h+'>');missing.append(h)
  (q/'design-context.md').write_text(text+'\n')
  images=[x for x in c['content'] if x['type']=='image']
  if images:(q/'screenshot.png').write_bytes(base64.b64decode(images[0]['data']))
  export_info={}
  if a and not a.get('isError'):
   ap=json.loads(a['content'][0]['text'])
   export_info={'rawImagesTruncated':ap['rawImagesTruncated'],'svgAssetsTruncated':ap['svgAssetsTruncated'],'download_pending':True,'source_identifiers_sha256':[hashlib.sha256(x['url'].encode()).hexdigest() for x in [ap['export']]+ap['rawImages']+ap['svgAssets']]}
  elif a:errors.append({'node_id':nid,'tool':'download_assets','error':'\n'.join(x.get('text','') for x in a.get('content',[]))})
  at=attrs[nid];n={'file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','frame_name':at['name'],'type':at['type'],'width':float(at['width']),'height':float(at['height']),'snapshot_dir':str(q.relative_to(D)),'status':'pending-rate-limit','context_captured':True,'context_sparse':False,'screenshot_captured':bool(images),'asset_capture_complete':False,'export_captured':False,'captured_at':now,'capture_schema_version':'1.0','client_frameworks':'react','client_languages':'typescript,css','code_connect':'default-enabled','pending_context_asset_identifiers_sha256':missing}
  nodes[nid]=n;write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid));write(q/'asset-map.json',[]);write(q/'asset-export-pending.json',export_info)
 f.unlink()
 if af.exists():af.unlink()
# Reuse only individually checksum-verified frozen snapshots; do not change their source versions.
for manifest_path in sorted(set(plan['reuse'].values())):
 source=Path(manifest_path).parent;old=json.loads(Path(manifest_path).read_text())
 assert old['freeze_status']=='frozen'
 expected={p:h for h,p in (line.split('  ',1) for line in (source/'checksums.sha256').read_text().splitlines())}
 ids=[nid for nid,mp in plan['reuse'].items() if mp==manifest_path]
 for nid in ids:
  n=copy.deepcopy(old['nodes'][nid]);assert n['status']=='complete' and n['asset_capture_complete']
  q=source/n['snapshot_dir'];owner=next(x for x in q.resolve().parents if (x/'checksums.sha256').is_file())
  oe={p:h for h,p in (line.split('  ',1) for line in (owner/'checksums.sha256').read_text().splitlines())}
  files=[f for f in q.rglob('*') if f.is_file()]+[owner/a['local_path'] for a in json.loads((q/'asset-map.json').read_text())]
  for f in files:
   rel=os.path.relpath(f,owner);assert rel in oe and sha(f)==oe[rel],str(f)
   inherited[os.path.relpath(f,D)]=oe[rel]
  for key in ['snapshot_dir','native_export_proof','raw_image_inventory_proof']:
   if n.get(key):n[key]=os.path.relpath(source/n[key],D)
  nodes[nid]=n
 sources.append({'manifest':manifest_path,'manifest_checksum':'sha256:'+sha(manifest_path),'node_ids':ids,'method':'Individual snapshot and referenced asset checksum verification; source dataset unchanged.'})
for nid in plan['required']:
 if nid not in nodes:
  at=attrs[nid];nodes[nid]={'file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','frame_name':at['name'],'type':at['type'],'width':float(at['width']),'height':float(at['height']),'snapshot_dir':'nodes/'+nid.replace(':','-'),'status':'pending-rate-limit','context_captured':False,'screenshot_captured':False,'asset_capture_complete':False,'missing_files':['design-context.md','metadata.json','screenshot.png','export.png','asset-map.json']}
pending=[nid for nid in plan['required'] if nodes[nid]['status']!='complete']
complete=len(plan['required'])-len(pending)
for col in collections.values():
 if all(nodes[nid]['status']=='complete' for nid in col['capture_node_ids']):col['status']='complete'
mapping=Path('docs/00-context/FIGMA-LINK-REVIEW.md');(D/'source-mapping.md').write_bytes(mapping.read_bytes())
blocker={'type':'figma-mcp-rate-limit','plan':'Education','observed_at':now,'message':'Figma MCP returned: You have reached the Figma MCP tool call limit on the Education plan.','failed_calls':errors,'secondary_issue':'Earlier bounded asset downloads had timeouts or incomplete bytes; retain exact missing asset identifiers and SVG truncation flags. Longer-timeout connectivity checks succeeded for two URLs; this does not establish complete dataset assets.','resolution':'Restore Figma MCP call availability, resume only pending captures from the approved review mapping, recover incomplete assets/SVG coverage, then verify checksums before freezing or activation.'}
m={'product_specification':'100ms-video-conferencing-and-live-streaming','dataset_id':D.name,'dataset_version':D.name,'capture_schema_version':'1.0','overall_status':'pending-rate-limit','freeze_status':'unfrozen','created_at':now,'updated_at':now,'source_mapping':str(mapping),'source_mapping_checksum':'sha256:'+sha(mapping),'frozen_source_mapping':'source-mapping.md','session_id':'a5aacfc6-dfad-49d9-a221-f1fc5734cb34','nodes':nodes,'collections':collections,'shared_capture_sources':sources,'use_cases':{'UC-14':{'source_artifact':'resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-14-change-session-layout.md','status':'pending-rate-limit','node_id':plan['required'][0],'node_ids':plan['required'],'pending_node_ids':pending}},'summary':{'required_snapshots':len(plan['required']),'complete_snapshots':complete,'pending_snapshots':len(pending),'new_contexts_retained':sum(n.get('context_captured',False) for nid,n in nodes.items() if nid not in plan['reuse']),'verified_inherited_snapshots':len(plan['reuse'])},'capture_blocker':blocker}
write(D/'manifest.json',m);write(D/'pending-tasks.json',[{'node_id':nid,'state':nodes[nid]['status'],'context_captured':nodes[nid].get('context_captured',False),'asset_capture_complete':False} for nid in pending]);write(D/'capture-state.json',{'nodes':{k:v for k,v in nodes.items() if k not in plan['reuse']},'errors':errors})
# Account for every downloaded local file, including assets without a completed node map.
write(D/'downloaded-asset-inventory.json',[{'local_path':str(f.relative_to(D)),'sha256':sha(f),'bytes':f.stat().st_size,'provenance':'Official Figma capture URLs from this session; availability alone is not a completeness claim.'} for f in sorted((D/'assets').glob('*')) if f.is_file()])
checks=dict(inherited)
for f in D.rglob('*'):
 if f.is_file() and f.name!='checksums.sha256':checks[str(f.relative_to(D))]=sha(f)
(D/'checksums.sha256').write_text(''.join(h+'  '+p+'\n' for p,h in sorted(checks.items())))
oldp=Path('docs/05-experiments/configurations/100ms-uc13-20261030-01.json');c=copy.deepcopy(json.loads(oldp.read_text()));C=Path('docs/05-experiments/configurations/100ms-uc14-20261030-01.json')
c.update(configuration_id=C.stem,comparison_group_id=C.stem,proposed_at=now,decided_at=now,pending_technical_prerequisites=['Complete and freeze the UC-14 Figma dataset; current candidate is pending-rate-limit.'])
uc=Path(m['use_cases']['UC-14']['source_artifact']);u=c['use_cases'][0]
for key in ['figma_dataset_version','figma_manifest','figma_manifest_checksum']:u.pop(key,None)
u.update(uc_id='UC-14',source_use_case=str(uc),source_checksum='sha256:'+sha(uc),candidate_figma_dataset_version=D.name,candidate_figma_manifest=str(D/'manifest.json'),dataset_activated=False)
c['runs'][0].update(uc_id='UC-14',run_id=C.stem+'-r1')
c['decision_provenance']={'inherited_configuration':str(oldp),'inherited_configuration_checksum':'sha256:'+sha(oldp),'researcher_instruction':c['decision_provenance']['researcher_instruction'],'scope':'Standing researcher authorization to reuse identity, exact 35 SEC IDs, model/audit/replicate/run order and Docker audit authorization. New dataset, prompt and source run are not activated/approved.'}
c['approval_provenance']={'source':'Standing reuse instruction retained in UC-12/UC-13 configurations plus current run-secure-aidlc uc-014 invocation.','recorded_at':now,'scope':'Existing experiment settings only; incomplete dataset and new prompt/source remain inactive.'};write(C,c)
result=subprocess.run(['python3','.codex/skills/run-secure-aidlc/scripts/validate_experiment_configuration.py',str(C)],capture_output=True,text=True);assert result.returncode==0,result.stdout+result.stderr
write(I/'preparation.json',{'artifact_type':'aidlc-preparation','uc_id':'UC-14','input_alias':'uc-014','status':'Blocked','current_step':'2 — Figma prerequisite before security coding prompt','configuration_artifact':str(C),'configuration_checksum':'sha256:'+sha(C),'configuration_validation':{'exit_code':0,'status':'valid'},'design':{'candidate_dataset_version':D.name,'manifest':str(D/'manifest.json'),'manifest_checksum':'sha256:'+sha(D/'manifest.json'),'dataset_activated':False,'summary':m['summary'],'blocker':blocker},'security_scope_activation_created':False,'prompt_generation_started':False,'source_generation_started':False,'run_activated':False,'source_mutated':False,'updated_at':now,'next_action':blocker['resolution']})
schema=copy.deepcopy(json.loads(Path('docs/02-construction/implementation/UC-13/schema.json').read_text()));schema.update(uc_id='UC-14',recorded_at=now,read_tables=['principals','participants','content_shares'],rationale='UC-14 uses existing view_preferences layout/picture_in_picture/side_panel fields, existing session version and mutation journal. No schema or migration change is proposed. Full prompt must reference approved UC-02 schema explicitly.');write(I/'schema.json',schema)
write(I/'runtime-integration.json',{'artifact_type':'runtime-integration-plan','uc_id':'UC-14','recorded_at':now,'status':'InspectedPendingDesignCompletion','inspected_sources':['finalsource/be/src/modules/sessions/preferences.service.ts','finalsource/be/src/modules/sessions/preferences.dto.ts','finalsource/be/src/modules/sessions/session.entities.ts','finalsource/fe/src/api/preferencesApi.ts'],'existing_behavior':['Atomic self-only preferences PATCH with field-presence guards and idempotency journal','PRESENTER requires an ACTIVE content share','PiP true forces sidePanel null','Omitted layout/PiP/panel fields retain prior values'],'implementation_plan':['Render selected view from acknowledged server preference; retain previous view on failure','Use existing session state hydration and preference client for layout, PiP and panel commands','Preserve device, background, content-sharing and transport state while changing personal view','Reconstruct all required frozen design states once the complete dataset is available'],'external_provider_required_for_layout':False,'new_schema_required':False,'new_dependency_selected':False,'evidence_limit':'Source inspection and environment availability only; no UC-14 build/runtime flow or security assessment performed.'})
print(json.dumps({'status':'Blocked','configuration':str(C),'manifest':str(D/'manifest.json'),'summary':m['summary'],'pending_nodes':len(pending),'rate_limit_errors':len(errors)}))
