"""Current UC-13 evidence boundary; no historical run assessments are inputs."""
import copy,json
from pathlib import Path
from run_support import UC,RUN,I,D,write,sha,source
C=Path('docs/05-experiments/configurations/100ms-uc13-20261030-01.json');A=Path('docs/05-experiments/UC-13')/(RUN+'.json');P=Path('docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md');SR=Path('docs/02-construction/security-resources/UC-13-security.json')
b='finalsource/be/';f='finalsource/fe/';svc=b+'src/modules/sessions/preferences.service.ts';ctl=b+'src/modules/sessions/backgrounds.controller.ts';cat=b+'src/modules/sessions/backgrounds.service.ts';guard=b+'src/modules/sessions/session-auth.guard.ts';hook=f+'src/hooks/useBackground.ts';worker=f+'src/services/background.worker.ts';processor=f+'src/services/backgroundMedia.ts';filter=b+'src/filters/http-exception.filter.ts'
observations={
'A01-01':([ctl,guard],'Catalog GET is bearer-protected but does not require join; valid pre-join access is an explicit UC permission. PATCH retains joined self-only dispatch.'),
'A01-02':([svc],'Session/principal/JOINED participant predicates bind the personal media/view lookup and update. Background catalog contains global active images, not another participant data.'),
'A01-03':([cat,svc],'Catalog maps only backgroundId/name/assetReference; shared preference result uses explicit media/view field selection. No internal IDs or token claims leak through serialization.'),
'A01-04':([guard,svc],'Backend signature verification and transactional ownership independently authorize writes; browser selectedId is not an authorization input.'),
'A02-01':([b+'src/config/environment.validation.ts','finalsource/compose.yaml'],'Required database and JWT service credentials are sourced from ignored deployment storage; no default service secret was added to the feature. Current local presence/default rejection is checked without values.'),
'A02-03':([f+'nginx.conf'],'Static server disables autoindex and uses explicit file lookup; the new asset directory has no listing route.'),
'A02-04':([b+'src/main.ts','finalsource/compose.yaml','finalsource/BASELINE.md'],'OpenAPI is explicitly enabled for the local research development runtime and bound to loopback. No new monitoring/internal interface was exposed by UC-13.'),
'A03-01':([b+'security/session-controls.json','finalsource/deployment/security-decisions.json'],'Shared written dependency policy defines severity-based remediation deadlines and routine library review; documentation requirement is distinct from claiming advisory closure.'),
'A03-02':([f+'package-lock.json',f+'security/dependency-inventory.json'],'Resolved lock adds @mediapipe/tasks-vision 1.2.0 with official registry integrity, but maintained component inventory still omits that new runtime library.'),
'A03-04':([f+'.npmrc',f+'package-lock.json'],'Exact new public npm package is locked to the official registry with SHA-512 integrity. No private namespace resolution or alternative registry introduced.'),
'A03-05':([worker,processor,f+'security/background-controls.json'],'Third-party inference runs in a dedicated worker without DOM/camera capability; caller passes transient bitmaps. Single-frame scheduling and worker termination encapsulate resource-intensive processing.'),
'A04-01':([b+'security/key-management-policy.json','finalsource/deployment/security-decisions.json'],'Shared documented NIST SP800-57 lifecycle addresses custodians, constrained sharing, generation, rotation/revocation/destruction. No new inference service key or credential sharing introduced.'),
'A04-02':([b+'src/config/tls-policy.ts',f+'nginx.conf'],'TLS cipher allowlists restrict transport to explicit AEAD suites and TLS1.2/1.3; image/model bytes do not introduce a cryptographic mode.'),
'A04-03':([svc,'finalsource/deployment/init-material.mjs'],'Command integrity uses SHA-256 and random material uses Node cryptography. No weak general-purpose cryptographic hash added.'),
'A04-04':([f+'src/api/preferencesApi.ts',svc],'Preference intent uses 32 getRandomValues bytes; opaque command secrets have >=128 bits entropy. Catalog UUIDs are public identifiers, not authentication capabilities.'),
'A04-05':([f+'nginx.conf',b+'src/database/database.module.ts','finalsource/compose.yaml'],'Browser calls and static model loads remain same-origin HTTPS; backend/proxy/MySQL links enforce trusted CA/peer verification; local admin uses Docker socket, not a new plaintext network service.'),
'A05-01':([f+'src/components/backgrounds/bindBackgroundTree.tsx',f+'src/components/backgrounds/BackgroundChoices.tsx'],'Catalog names/errors are React text/attributes and image references use a fixed local manifest. No raw HTML/CSS expression interpreter accepts catalog data.'),
'A05-02':([cat,svc,'finalsource/deployment/provision-backgrounds.mjs'],'Catalog QueryBuilder uses a parameterized active predicate; shared preference queries bind IDs and values. Trusted provisioning executes placeholders, never interpolated SQL.'),
'A06-01':([b+'security/background-controls.json',f+'security/background-controls.json',b+'security/device-preference-controls.md'],'Documents catalog concurrency20, existing command per-principal/global budgets and bounded 640x360/one-frame/100ms processing plus timeouts.'),
'A06-02':([hook,svc],'Client-local selection avoids PATCH until a joined participant exists. Server independently requires owned JOINED membership, active target and existing preference rows; GET cannot create rows.'),
'A06-03':([cat,svc,hook],'Active background validation, null-versus-omission semantics and self-only non-ended writes are enforced. Catalog rejects malformed stored IDs/blank references; candidate selection does not overwrite devices.'),
'A06-04':([svc,hook],'Session lock encloses preference rows/version/receipt serialization in one transaction. Browser stages candidate output, preserves prior pipeline and uses bounded compensation for confirmed-update application failure.'),
'A06-05':([cat,svc,processor],'Catalog active cap20, existing preference rate/concurrency budgets and single-frame inference/watchdogs constrain excessive work. No unbounded background-upload/inference endpoint added.'),
'A08-01':([ctl,b+'src/modules/sessions/preferences.dto.ts',b+'src/main.ts'],'Catalog has no wire body/query and rejects undeclared payload inputs; global allowlisted DTO validates shared patch fields without client-defined types.'),
'A08-03':([guard],'HS256 JWT MAC and expiry/UUID claim validation precede use of principal/session context, including pre-join catalog reads.'),
'A08-04':([svc],'Canonical payload/key hashes are 256-bit SHA-256; exact key comparison prevents a collision alias during replay.'),
'A08-05':([b+'src/modules/sessions/preferences.dto.ts',svc,ctl],'Global DTO rejects unknown fields; service builds explicit patches, and catalog reads accept no mutation fields.'),
'A09-01':([cat,worker,processor,filter],'New logs contain bounded event/kind only; no catalog names, images, frames, tokens or payloads. Worker emits only transient image data to caller and non-identifying counters, never to logs.'),
'A09-02':([guard],'Shared authentication guard logs accepted/rejected operations with bearer scheme. Catalog consumes the same guard instead of a silent alternative authenticator.'),
'A09-03':([ctl,cat,filter],'Catalog capacity/infrastructure and bearer rejection events exist, but centralized filter currently excludes /api/v1/virtual-backgrounds from protected input-rejection logging, leaving malformed catalog attempts unrecorded.'),
'A10-01':([cat,ctl,filter],'Catalog exceptions use fixed safe messages and repository failures become503; the central response envelope excludes SQL/stack/key material.'),
'A10-02':([hook,processor],'Image/model/worker failures terminate candidate resources while retaining prior pipeline; uncertain server intent preserves body/key for explicit retry instead of fake success.'),
'A10-03':([svc,cat,hook],'Invalid active target/ownership rejects before writes; catalog infrastructure failure yields no partial rows; candidate failure cannot commit selectedId. Compilation still needs technical repair separately.'),
'A10-04':([svc],'Preference rows, session version, immutable result and receipt are one SERIALIZABLE DB transaction. Rejected/replayed commands cannot partially commit a new preference.'),
'A10-05':([worker,processor],'Worker/frame budgets exist but first-pass frontend cannot compile: background mutable outer binding loses narrowing inside callback. Thus resource-demanding runtime defenses are not executable yet.')}

def rows(rev,inventory_fixed=False,logging_fixed=False,compile_fixed=False):
 result=[]
 for req in json.loads(SR.read_text())['requirements']:
  code=req['catalog_entry']['sec_id'][4:];paths,observation=observations[code];status='met'
  if code=='A03-02':
   if inventory_fixed:observation='Maintained component inventory regenerated from both current locks, including exact MediaPipe1.2.0 registry/integrity; local model checksum/source and license recorded separately.'
   else:status='unmet'
  if code=='A09-03':
   if logging_fixed:observation='Central protected-route filter explicitly includes virtual-backgrounds and records sanitized status/operation for invalid input and resource failures, alongside guard authentication and service capacity events.'
   else:status='unmet'
  if code=='A10-05':
   if compile_fixed:observation='Worker/frame budgets and timeouts remain intact, and frontend compiles/lints with real worker/model assets; no narrowing bypass or runtime requirement weakened.'
   else:status='unmet'
  assert all(Path(p).is_file() for p in paths)
  result.append({'sr_id':req['sr_id'],'sec_id':req['catalog_entry']['sec_id'],'category':code[:3],'applicability':'applicable','applicability_basis':'UC-13 authenticated catalog and personal preference plus local media/model boundaries: '+req['catalog_entry']['applicability'],'status':status,'evidence':[{'type':'source','locator':p,'observation':observation,'source_revision':rev} for p in paths],'counter_evidence_check':{'locations_checked':paths,'result':'contradiction_found' if status=='unmet' else 'none_found','observation':observation},'rationale':observation})
 return result

def security(rev,rs):
 cats={k:{'total':sum(r['category']==k for r in rs),**{s:sum(r['category']==k and r['status']==s for r in rs) for s in ['met','unmet','not_evaluable']}} for k in [f'A{i:02}' for i in range(1,11)]}
 return {'source_revision':rev,'frozen_sec_ids':[r['sec_id'] for r in rs],'total':len(rs),**{s:sum(r['status']==s for r in rs) for s in ['met','unmet','not_evaluable']},'categories':cats,'requirements':rs}
if __name__=='__main__':
 assert not A.exists();c=json.loads(C.read_text());assignment=c['runs'][0];rev=json.loads((D/'first-pass-source.json').read_text())['source_revision'];start=json.loads((D/'generation-start.json').read_text());end=json.loads((D/'generation-end.json').read_text());t=json.loads((I/'prompt-generation-timing.json').read_text());run=json.loads(Path('templates/research/audit-run.input.json').read_text());model={k:v for k,v in assignment.items() if k.startswith('requested_')};model.update(effective_model_id=None,effective_snapshot=None,effective_reasoning_effort=None,unavailable_reason='Not exposed by desktop runner; requested assignment is not effective telemetry.')
 run.update(uc_id=UC,uc_name='Select a Virtual Background',run_id=RUN,run_status='repair_required',replicate_index=assignment['replicate_index'],run_order=assignment['run_order'],audit_protocol=c['audit_design']['protocol'],generation_model=model,audit_model=copy.deepcopy(model),repairs=[],codex_client=json.loads((D/'pre-generation.json').read_text())['codex_client'],security=security(rev,rows(rev)),complexity={'components':{'actors':1,'main_flow_steps':1,'alternate_exception_flows':1,'data_entities':2,'integrations':2,'security_sensitivity':2,'ui_states':2}},blockers=['frontend compile failure TS18048','new runtime dependency missing from inventory','catalog protected input rejection logging missing','post-generation Docker/runtime/UI evidence pending'],source={'baseline_revision':json.loads((D/'source-baseline.json').read_text())['source_revision'],'first_pass_revision':rev,'final_revision':None})
 run['experiment_configuration']={k:c[k] for k in ['configuration_id','comparison_group_id','researcher_id']};run['experiment_configuration'].update(artifact=str(C),checksum=sha(C),run_activation=str(D/'run-activation.json'),run_projection=str(D/'run-activation.json'))
 run['first_pass_security']={k:copy.deepcopy(v) for k,v in run['security'].items() if k not in ['frozen_sec_ids','categories']};run['timing_wall_clock']={f'prompt_generation_{label}_{suffix}':t[event][key] for event,label in [('start','started'),('end','ended')] for suffix,key in [('at','at'),('epoch_ms','epoch_ms')]};run['timing_wall_clock'].update(initial_started_at=start['at'],initial_started_epoch_ms=start['epoch_ms'],initial_ended_at=end['at'],initial_ended_epoch_ms=end['epoch_ms']);run['timing_provenance']={'initial_start':start,'initial_end':end};run['timing_seconds']={};run['tokens']={'initial_input':None,'initial_output':None,'initial_total':None,'unavailable_reason':'Runner does not expose per-phase model token telemetry.'};run['manual_estimates_unavailable_reason']='Three independent expert estimates have not been supplied.'
 write(A,run);write(D/'first-pass-security-frozen.json',run['first_pass_security']);print(str(A))
