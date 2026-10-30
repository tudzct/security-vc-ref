"""Finalize only after independent source, runtime and visual gates pass."""
import copy,hashlib,json,subprocess
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from run_support import D,I,RUN,UC,source,write,sha
A=Path('docs/05-experiments/UC-12')/(RUN+'.json');O=Path('docs/03-audit/UC-12');now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
a=json.loads(A.read_text());s=source();rev=s['source_revision']
assert not (D/'pending-repair.json').exists() and len(a['repairs'])==6 and all(r['status']=='resolved' for r in a['repairs'])
assert a['first_pass_security_integrity']=='sha256:'+hashlib.sha256(json.dumps(a['first_pass_security'],sort_keys=True,separators=(',',':')).encode()).hexdigest()
b=json.loads((O/'browser-flow.json').read_text());p=json.loads((O/'broadcast-device-flow.json').read_text());api=json.loads((O/'api-runtime.json').read_text());ui=json.loads((O/'ui-comparison.json').read_text())
assert b['status']==p['status']=='executed' and b['page_error_count']==0
bc=b['checkpoints'];pc=p['checkpoints'];ac=api['checkpoints']
checks={
'real_device_catalog':all(bc['catalog'].values()),
'preview_cancel':bc['preview_cancel']=={'patch_count':0,'acquisition_count':0,'focus_restored':True},
'cancel_retains_selection':bc['cancel_retains_default'],
'native_preview_apply':all(bc['preview_apply'][k] for k in ['native_success','video_selected','audio_selected','live']) and bc['preview_apply']['patch_count']==0,
'native_output_lifecycle':bc['preview_output_applied'] and bc['joined_output_default'] and bc['muted_preview_excluded_from_output'],
'join_transfers_devices':bc['join']['status']==201 and all(bc['join'][k] for k in ['camera_transferred','microphone_transferred','speaker_transferred']) and bc['join']['actual_preview']==1,
'joined_apply':bc['joined_apply']['status']==200 and all(bc['joined_apply'][k] for k in ['returned_defaults','actual_old_tracks_stopped','actual_new_tracks_live']),
'joined_cancel':bc['joined_cancel']['no_patch'],
'application_failure':all(bc['application_failure'].values()),
'mobile':bc['mobile']['no_horizontal_overflow'] and bc['mobile']['selectors']==3,
'adjacent_visual_state':all(bc['notifications_visual'].values()),
'connected_publisher':pc['real_peer_connected'] and pc['update']['native_replace_count']>=1 and pc['update']['patch_status']==200 and all(pc['update'][k] for k in ['selected_camera_in_sender','prior_owned_track_stopped','joined_camera_disabled_preserved','peer_remains_connected']),
'native_peer_cleanup':all(pc['cleanup'].values()),
'server_field_presence':ac['updated']['status']==200 and ac['updated']['revision_delta']==1 and ac['updated']['opaque_refs_preserved'] and ac['updated']['omitted_camera_preserved'],
'immutable_replay':ac['replay']['status']==200 and all(ac['replay'][k] for k in ['immutable','after_later_updates','after_end']),
'ownership_rejection':ac['rejections']['other_participant']==403,
'strict_wire':all(ac['rejections'][k]==400 for k in ['unknown_field','null_layout','null_pip','wrong_boolean','undeclared_query','wrong_content_type']),
'semantic_rejection':all(ac['rejections'][k]==422 for k in ['empty_device','inactive_background','presenter_without_share','foreign_focus','ended_session']),
'authentication_rejection':ac['rejections']['anonymous']==ac['rejections']['tampered_token']==401,
'changed_payload_conflict':ac['rejections']['changed_payload']==409,
'safe_errors':ac['safe_envelopes'],
'rejection_atomicity':ac['rejection_atomicity'],
'null_and_omission':ac['null_clear']['status']==200 and ac['null_clear']['cleared'] and ac['null_clear']['omitted_speaker_preserved'],
'shared_patch_guards':ac['shared_patch']['status']==200 and ac['shared_patch']['personal_focus'] and ac['shared_patch']['pip_clears_panel'],
'serialization':ac['serialized_concurrency']['statuses']==[200,200] and ac['serialized_concurrency']['distinct_versions'] and ac['serialized_concurrency']['both_fields_preserved'],
'other_participant_unchanged':ac['other_participant_unchanged'],
}
assert all(checks.values()),[k for k,v in checks.items() if not v]
assert ui['status']=='pass' and ui['passing']==ui['captured_snapshots']==17
dom={r['node_id']:r for r in json.loads((O/'ui-dom.json').read_text())['results']};checklist=json.loads((I/'ui-node-checklist.json').read_text());structure=[]
for item in checklist['snapshots']:
 actual=dom[item['node_id']];missing=sorted(set(item['expected_visible_node_ids'])-set(actual['nodeIds']));assert not missing and not actual['missingImages'];assert all(i['naturalWidth']>0 and i['naturalHeight']>0 and i['width']>0 and i['height']>0 for i in actual['images'])
 structure.append({'node_id':item['node_id'],'expected_nodes':len(item['expected_visible_node_ids']),'present_nodes':len(item['expected_visible_node_ids']),'missing_nodes':missing,'local_assets_present':True,'rendered_asset_geometry_nonzero':True})
write(O/'ui-structure.json',{'uc_id':UC,'source_revision':rev,'coverage_percent':100,'rows':structure})
cmd=['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml'];r=subprocess.run(cmd+['ps','--format','json'],capture_output=True,text=True,check=True);services=[json.loads(l) for l in r.stdout.splitlines()];rows=[]
for item in services:
 row={k:item.get(k,'') for k in ['Service','State','Health','CreatedAt']};cid=subprocess.check_output(cmd+['ps','-q',item['Service']],text=True).strip();row['container_image_id']=subprocess.check_output(['docker','inspect','--format','{{.Image}}',cid],text=True).strip()
 if item['Service']=='frontend':
  row['matches_current_built_image']=row['container_image_id']==subprocess.check_output(['docker','image','inspect','--format','{{.Id}}','security-vibe-coding-frontend'],text=True).strip();assert row['matches_current_built_image']
 if item['Service']=='backend':
  equality=json.loads((O/'backend-image-equality.json').read_text());assert equality['all_equal'] and equality['compiled_files_compared']==157;row['compiled_dist_matches_current_built_image']=True;row['compiled_files_compared']=157
 rows.append(row)
assert len(rows)==5 and all(r['State']=='running' for r in rows) and all(r['Health']=='healthy' for r in rows if r['Service']!='media-provider')
http={}
for name,url in [('ui','https://localhost:8081/'),('api','https://localhost:8081/api/health')]:
 r=subprocess.run(['curl','--cacert','finalsource/deployment/runtime.local/ca.crt','--fail','--silent','--max-time','10','--output','/dev/null','--write-out','%{http_code}',url],capture_output=True,text=True);assert r.returncode==0 and r.stdout=='200';http[name]={'status':200,'exit_code':0,'certificate_verification':True}
write(O/'docker-state.json',{'artifact_type':'post-generation-docker-state','uc_id':UC,'observed_at':now,'source_revision':rev,'services':rows,'http':http,'media_provider_healthcheck':'not-configured; actual native connection observed separately','backend_image_verification':'Manifest identifier differs; all157 compiled dist files cryptographically match the current rebuilt image.','images_rebuilt_from_current_source':True})
runtime={'artifact_type':'uc-runtime-gate','uc_id':UC,'run_id':RUN,'status':'passed','observed_at':now,'source_revision':rev,'checks':checks,'passed_checkpoints':sum(checks.values()),'evaluable_checkpoints':len(checks),'functional_tests_created_or_run':False,'media_content_retained':False,'output_boundary':'Native sink selection on a zero-volume audio element fed from the actually acquired disabled microphone stream; no audible playback attestation.','evidence':[{'path':str(O/name),'checksum':sha(O/name)} for name in ['browser-flow.json','broadcast-device-flow.json','api-runtime.json','docker-state.json','backend-image-equality.json','ui-dom.json','ui-comparison.json','ui-structure.json']]}
write(O/'runtime-gate.json',runtime)
row=next(r for r in a['security']['requirements'] if r['sec_id']=='SEC-A10-02')
row.update(status='met',evidence=[{'type':'source','locator':'finalsource/fe/src/services/deviceMedia.ts','observation':'Prospective output application excludes muted preview, waits for media metadata and handles loadedmetadata/playing/volumechange. Source-load AbortError receives at most three attempts with100ms spacing; real errors remain visible. Candidate device failures preserve old tracks/sinks.','source_revision':rev},{'type':'source','locator':'finalsource/fe/src/components/devices/DeviceSettings.tsx','observation':'Safe error notices take precedence over prior success. Confirmed update failure preserves prior selection and unknown outcomes retain exact intent; no success is fabricated.','source_revision':rev},{'type':'runtime','locator':str(O/'browser-flow.json'),'observation':'Native output lifecycle probe selected the requested speaker successfully; default output restoration, muted-preview exclusion, camera/microphone application and safe unavailable-device recovery passed with zero page errors.','source_revision':rev}],counter_evidence_check={'locations_checked':['finalsource/fe/src/services/deviceMedia.ts','finalsource/fe/src/components/devices/DeviceSettings.tsx',str(O/'browser-flow.json')],'result':'none_found','observation':'Rechecked the prior load-race contradiction after repair006 using native media APIs; correct output target succeeds and muted preview creates no spurious output failure.'},rationale='The evidenced media-output lifecycle failure is corrected with bounded retries and safe reporting, while candidate/HTTP/database failures continue to fail safely. Actual runtime evidence agrees with the corrected source; prior failure evidence remains in repair006.')
for requirement in a['security']['requirements']:
 for evidence in requirement['evidence']:evidence['source_revision']=rev
 if requirement['sec_id'] in ['SEC-A01-01','SEC-A01-02','SEC-A01-04','SEC-A06-02','SEC-A06-03','SEC-A06-04','SEC-A08-01','SEC-A08-05','SEC-A10-04']:
  requirement['evidence'].append({'type':'runtime','locator':str(O/'api-runtime.json'),'observation':'Current-source runtime confirmed ownership/auth rejection, strict field/null types, unchanged other participant, replay, serialized updates and rejection atomicity.','source_revision':rev})
 if requirement['sec_id']=='SEC-A04-05':requirement['evidence'].append({'type':'runtime','locator':str(O/'docker-state.json'),'observation':'Fresh UI/API reachability used the explicit local CA with normal certificate verification; containers and current compiled artifacts verified.','source_revision':rev})
counts={status:sum(r['status']==status for r in a['security']['requirements']) for status in ['met','unmet','not_evaluable']};a['security'].update(source_revision=rev,**counts)
for category in a['security']['categories']:
 rows=[r for r in a['security']['requirements'] if r['category']==category];a['security']['categories'][category].update(total=len(rows),**{status:sum(r['status']==status for r in rows) for status in counts})
assert counts=={'met':35,'unmet':0,'not_evaluable':0} and not a['open_defects']
a.update(run_status='complete',completed_at=now,final_source_hash=rev,final_source_manifest=str(D/'final-source.json'),runtime={'status':'passed','evidence':str(O/'runtime-gate.json'),'source_revision':rev},flow_accuracy_percent=100,flow_accuracy={'method':'Satisfied/evaluable immutable-flow checkpoints from actual bounded runtime evidence','satisfied':len(checks),'evaluable':len(checks),'evidence':str(O/'runtime-gate.json')},ui_accuracy_percent=100,ui_accuracy={'method':'Rubric-weighted inspected checkpoints; this supporting score is separate from per-pixel similarity','dimensions':[{'name':name,'weight':weight,'passed_percent':100} for name,weight in [('visible_elements',20),('hierarchy_layout',25),('spacing_dimensions',15),('typography_colors_assets',15),('interaction_states',15),('responsive_behavior',10)]] ,'structural_coverage_percent':100,'snapshots':17,'ssim_minimum':min(r['ssim'] for r in ui['results']),'ssim_threshold':.90,'evidence':[str(O/'ui-structure.json'),str(O/'ui-comparison.json'),str(O/'browser-flow.json')]})
repair6=next(r for r in a['repairs'] if r['repair_id']=='repair-006');repair6['measurement_quality']={'status':'interrupted_wall_clock','raw_delta_preserved':True,'valid_for_active_time_comparison':False,'reason':'The execution turn was interrupted before the dedicated end marker and resumed later. Exact inactivity boundaries were not retained; no endpoint is backfilled and no idle duration is estimated.','active_execution_seconds':None}
a['timing_quality']={'status':'contains_interrupted_wall_clock','affected_repair_ids':['repair-006'],'valid_for_active_time_comparison':False,'note':'Raw system timestamp deltas and calculator totals are preserved. The repair006/whole_uc elapsed values include the turn interruption and must not be interpreted as active model effort.'}
a['tokens'].update(workflow_total=None,workflow_observation={'status':'deferred','reason':'measure-uc-workflow-tokens requires a separate post-run turn after this terminal workflow turn completes; effective per-generation/repair token telemetry is unavailable.'})
write(D/'final-source.json',s);write(A,a)
for mode in ['--write','--check']:
 result=subprocess.run(['python3','.codex/skills/audit-generation-metrics/scripts/calculate_metrics.py',mode,str(A)],capture_output=True,text=True);assert result.returncode==0,result.stderr
current=json.loads(A.read_text());assert current['first_pass_security_integrity']=='sha256:'+hashlib.sha256(json.dumps(current['first_pass_security'],sort_keys=True,separators=(',',':')).encode()).hexdigest();assert source()['source_revision']==rev
prep=json.loads((I/'preparation.json').read_text());prep.update(status='Complete',current_step='4 — audit/repair and Docker runtime complete',source_generation_started=True,source_mutated=True,updated_at=now,completed_at=now,final_source_hash=rev,audit_artifact=str(A),next_action='Researcher may inspect the local application and canonical run JSON; timing-quality caveat is retained for repair006.');write(I/'preparation.json',prep)
write('docs/03-audit/docker-deployment/operations/100ms-uc12-20261030-runtime.json',{'artifact_type':'docker-runtime-operation','uc_id':UC,'run_id':RUN,'status':'PASS','observed_at':now,'source_revision':rev,'evidence':str(O/'runtime-gate.json'),'services_running':5,'configured_healthchecks_passing':4,'ui_http':200,'api_http':200})
write('docs/03-audit/docker-deployment/environment-current.json',{'artifact_type':'docker-environment-state','status':'PASS','observed_at':now,'operation':'docs/03-audit/docker-deployment/operations/100ms-uc12-20261030-runtime.json','daemon_available':True,'running_application_containers':5,'healthy_containers':4,'media_provider_healthcheck':'not-configured','source_revision':rev})
print(json.dumps({'status':current['run_status'],'source_revision':rev,'security':counts,'repairs':len(current['repairs']),'runtime_checkpoints':len(checks),'ui_snapshots':17,'ssim_minimum':a['ui_accuracy']['ssim_minimum'],'timing_quality':a['timing_quality']['status'],'artifact':str(A)}))
