"""Sanitized current-run Docker observation; never persists Config.Env or raw logs."""
import json,subprocess,re,hashlib,datetime
from pathlib import Path
D=Path('docs/03-audit/UC-08');R=Path('docs/02-construction/implementation/UC-08/runs/100ms-uc08-20261029-01-r1')
base=['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml']
def run(args):return subprocess.check_output(args,text=True,stderr=subprocess.DEVNULL)
revision=run(['python3',str(D/'source_revision.py')]).strip();current=json.loads(run(['python3',str(D/'source_revision.py'),str(R/'final-source.json')])) if False else None
source_files={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in run(['git','ls-files','--cached','--others','--exclude-standard','finalsource']).splitlines() if Path(p).is_file()}
services=[]
for service in ['backend','frontend','database','media-provider','provider-adapter']:
 cid=run(base+['ps','-q',service]).strip();j=json.loads(run(['docker','inspect',cid]))[0]
 entry={'service':service,'container_id':cid,'state':j['State']['Status'],'health':j['State'].get('Health',{}).get('Status','not_configured'),'image_id':j['Image']}
 if service in ['backend','frontend']:
  rid='005' if service=='backend' else '010';prefix='finalsource/be/' if service=='backend' else 'finalsource/fe/';old=json.loads((R/f'repair-{rid}-after-source.json').read_text())['files'];log=(D/f'build/repair-{rid}-build.log').read_text();configs=re.findall(r'exporting config (sha256:[0-9a-f]{64})',log);manifests=re.findall(r'exporting manifest list (sha256:[0-9a-f]{64})',log)
  entry.update(build_evidence=f'docs/03-audit/UC-08/build/repair-{rid}-build.log',build_source_revision=json.loads((R/f'repair-{rid}-after-source.json').read_text())['source_revision'],build_context_unchanged=all(source_files.get(p)==h for p,h in old.items() if p.startswith(prefix)) and all(p in old for p in source_files if p.startswith(prefix)),exported_image_config=configs[-1] if configs else None,exported_manifest=manifests[-1] if manifests else None)
  entry['running_image_matches_build']=entry['image_id'] in configs+manifests
 services.append(entry)
log=run(base+['logs','--no-color','--since','30m','backend']);events={x:len(re.findall(r"\b"+re.escape(x)+r"\b",log)) for x in ['session_authentication','session_request_rejected','session_scope_rejected','participant_cursor_rejected','participant_roster_read','participant_membership_rejected','participant_global_limit','participant_roster_unavailable']}
# Only positive/negative indicators are retained; never excerpts containing application data.
logging={'scope':'last30m current backend logs; operational observations, not exhaustive event injection','event_counts':events,'jwt_shaped_material_detected':bool(re.search(r'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}',log)),'raw_display_names_detected':any(n in log for n in ['Local Host','Local Viewer','Local Participant'])}
result={'artifact_type':'docker-environment-operation','uc_id':'UC-08','run_id':R.name,'observed_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'mode':'run','source_revision':revision,'docker_server_version':run(['docker','version','--format','{{.Server.Version}}']).strip(),'compose_version':run(['docker','compose','version','--short']).strip(),'services':services,'compose_configuration_valid':subprocess.run(base+['config','--quiet'],capture_output=True).returncode==0,'source_rebuild_performed':True,'authorization':'Existing researcher approval for Docker build/start/audit and current approved UC-08 prompt','logging':logging,'reachability':{'frontend':'Verified HTTPS Chrome natural viewport captures; normal CA/hostname validation','backend':'Real authenticated HTTPS API observations, verified service CA/hostname','evidence':['docs/03-audit/UC-08/live-stream-api-observations.json','docs/03-audit/UC-08/conference-api-observations.json','docs/03-audit/UC-08/conference-ui-flow.json','docs/03-audit/UC-08/live-ui-flow.json']}}
result['status']='PASS' if all(x['state']=='running' and x['health']in ['healthy','not_configured'] for x in services) and all(x.get('build_context_unchanged',True) and x.get('running_image_matches_build',True) for x in services) and result['compose_configuration_valid'] else 'BLOCKED'
(D/'environment-final.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({'status':result['status'],'services':[{k:v for k,v in x.items() if k in ['service','health','build_context_unchanged','running_image_matches_build']}for x in services],'logging':logging}))
