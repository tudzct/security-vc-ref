#!/usr/bin/env python3
"""Owned archive portability proof through the common CLI; no product traffic/credentials."""
from pathlib import Path
import argparse,hashlib,json,sys,time,uuid
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'src'))
from zap_assessment.product_cli import main
from zap_assessment.product_resources import preflight
from zap_assessment.product_binding import inspect_backend,FORMAT
from zap_assessment.archive_control import discovery
from zap_assessment.runtime import docker
from zap_assessment.discovery import canonical_hash
from zap_assessment.bola_research import save

def run(output,kind,track):
    out=Path(output).resolve();out.mkdir(parents=True,mode=0o700,exist_ok=False)
    if track=='bola-ownership':
        import os
        from zap_assessment.bola_research import LIMITS
        stat=os.statvfs(out);free=stat.f_bavail*stat.f_frsize
        if free<LIMITS['reserveBytes']:raise ValueError('DirectClient host reserve reached')
        save(out,'PREFLIGHT.json',{'profile':'DirectClient owned HTTP control','hostFree':free,'reserveBytes':LIMITS['reserveBytes'],'nativeScannerProvisioned':False})
    else:save(out,'PREFLIGHT.json',preflight(out))
    root=Path(__file__).resolve().parents[2];name='mp-control-'+uuid.uuid4().hex[:10];net=name+'-net';created=[]
    def cli(*args):
        code=main(list(map(str,args)))
        if code:raise RuntimeError('common CLI returned '+str(code))
    try:
        image=json.loads((root/'zap-product-assessment/profiles/runtime-baseline.json').read_text())['boundary']
        docker(['network','create','--label','zpa.control='+name,net]);created.append(('network',net))
        docker(['run','-d','--name',name,'--label','zpa.control='+name,'--label','com.docker.compose.project=owned-archive-control',
            '--network',net,'--network-alias','archive-api','--expose','18080','-p','127.0.0.1::18080','--memory','96m','--pids-limit','64',
            '--read-only','--cap-drop','ALL','-v',str(root/'zap-product-assessment/src/zap_assessment/archive_control.py')+':/control.py:ro',image,
            'python','/control.py','--host','0.0.0.0','--port','18080']);created.append(('container',name))
        value=json.loads(docker(['inspect','--format',FORMAT,name]));n=value['networks'][net]
        binding={'containerId':value['id'],'imageId':value['image'],'startedAt':value['started'],'networkId':n['NetworkID'],'address':n['IPAddress']}
        selection={'transport':'docker-http/1.0','container':name,'environment':'owned-archive-control','network':net,'port':18080,'expectedBinding':binding}
        b,proof=inspect_backend(selection);d=discovery(root,b,proof['scannerOrigins'],proof['directOrigins'])
        save(out,'selection.json',selection);save(out,'discovery.json',d)
        deadline=time.time()+15
        from zap_assessment.bola_http import exchange
        while True:
            try:exchange(proof['directOrigins'][0],'GET','/principal',{},None,2);break
            except Exception:
                if time.time()>deadline:raise
                time.sleep(.2)
        now=time.time();a={'issuer':'owned control runner','scopeOrigin':'explicit-user-authorization','authorizationRef':'Implementation prompt: owned synthetic HTTP/JSON-bearer/control fixtures; no product runtime grant',
          'notBefore':now-1,'notAfter':now+900,'productLocation':str(root),'environment':'owned-archive-control','bindingSha256':canonical_hash(b),
          'tracks':['be-anonymous','be-authenticated','bola-ownership'],'operationIds':[o['id'] for o in d['operations']],
          'permissions':['network','setup','login','read','poststate','mutation','cleanup','active'],
          'secretPersistenceAccepted':True,'retentionScope':'fresh owned synthetic secrets only, private local; no product credentials'}
        save(out,'authority.json',a)
        common=['--product',root,'--discovery',out/'discovery.json','--recipe','archive-control/1.0']
        if track=='be-anonymous':
            cases=[{'id':'echo','operationId':'echo','method':'POST','path':'/echo','body':{'label':'owned marker'},'category':'public-success','fixtureRefs':['owned-echo'],
                    'expected':{'statuses':[201],'contentType':'application/json','equals':{'/accepted':'owned marker'},'present':[]}},
                   {'id':'denial','operationId':'identity','method':'GET','path':'/principal','body':None,'category':'protected-denial','fixtureRefs':[],
                    'expected':{'statuses':[401],'contentType':'application/json','equals':{'/fault':'denied'},'present':[]}}]
            w={'operationIds':['echo','identity'],'permissions':['read','mutation','active'],'cases':cases,
               'fixtures':[{'id':'owned-echo','runId':name,'ownership':'owned stateless echo control','preparationEvidence':['discovery.json'],'cleanup':'no state retained'}],
               'dispositions':[{'operationId':o['id'],'disposition':'public-exercise' if o['id']=='echo' else 'protected-denial' if o['id']=='identity' else 'conditional','reason':'owned bounded subset; inventory retained'} for o in d['operations']],
               'campaigns':[{'id':'echo-json','caseId':'echo','ruleIds':[40012,40018],'vectors':['JSON-body'],'mutableKeys':['label'],'maxForwarded':30,'strength':'LOW','baselineSeed':True}]}
            save(out,'anon-workload.json',w)
            cli('plan',*common,'--track','be-anonymous','--selection',out/'selection.json','--authority',out/'authority.json','--workload',out/'anon-workload.json','--run-id',name,'--output',out/'anon-plan.json')
            extra=['--interrupt-after','0'] if kind=='interrupted' else []
            code=main(list(map(str,['run','--plan',out/'anon-plan.json','--selection',out/'selection.json','--output',out/'native',*extra])))
            save(out,'CLI_RESULT.json',{'returnCode':code,'kind':kind,'source':'owned-control','notProductRuntime':True})
            return
        setup={'operationIds':['join','login','identity'],'permissions':['setup','login','read'],'actorRefs':{'reader-one':'READER','reader-two':'READER'}}
        save(out,'setup-workload.json',setup)
        cli('plan',*common,'--track','be-authenticated','--selection',out/'selection.json','--authority',out/'authority.json','--workload',out/'setup-workload.json','--run-id',name,'--output',out/'setup-plan.json')
        cli('prepare','--plan',out/'setup-plan.json','--selection',out/'selection.json','--output',out/'setup')
        actors=json.loads((out/'setup/actors.json').read_text());save(out,'native-actor.json',actors['reader-one'])
        if track=='bola-ownership':
            from zap_assessment.bola_research import DirectClient
            from zap_assessment.product_binding import verify_binding
            from zap_assessment.product_workflow import authority_check
            inspection=lambda:verify_binding(d,selection,require_direct=True)
            authority_check(a,d,'bola-ownership',['create'],['network','setup'])
            direct=DirectClient(d,b,inspection,out/'fixture-direct',{'permissions':['setup']},actor_refs=tuple(actors),allow_empty=True);direct.set_tokens(actors)
            status,body,evidence=direct.request('owned-document','reader-one',{'operationRef':'create','method':'POST','path':'/documents','body':{'title':'owned archive'}},'setup')
            if status!=201:raise ValueError('control document creation failed; no replay')
            key=body['entry']['key'];save(out,'FIXTURE_LEDGER.json',[{'runId':name,'wireId':key,'ownerRef':'reader-one','creationEvidence':evidence,'source':'owned control'}])
            request=lambda oid,method,body=None:{'operationRef':oid,'method':method,'path':'/documents/'+key,'body':body}
            ad={k:{'subject':v['subject'],'role':v['role'],'identityRequest':v['identityRequest'],'subjectPointer':v['subjectPointer']} for k,v in actors.items()}
            base={'observerRef':'reader-one','resourceRef':'document','state':'live','policyEvidenceRefs':['archive-source'],'beforeRequest':request('read','GET'),'afterRequest':request('read','GET'),
                  'disclosurePointer':'/entry/key','disclosureValue':key}
            cases=[{**base,'id':'cross-read','actorRef':'reader-two','relation':'nonowner','action':'read','request':request('read','GET')},
                   {**base,'id':'rename','actorRef':'reader-one','relation':'owner','action':'rename','request':request('rename','PATCH',{'title':'renamed'}),'postEquals':{'/entry/title':'renamed'}},
                   {**base,'id':'soft-delete','actorRef':'reader-one','relation':'owner','action':'remove','request':request('remove','DELETE'),'postEquals':{'/entry/phase':'archived'}}]
            w={'operationIds':['identity','read','rename','remove'],'permissions':['read','poststate','mutation'],'actors':ad,'resources':{'document':{'ownerRef':'reader-one','wireId':key,'creationEvidence':'owned create receipt','idPointer':'/entry/key','ownerPointer':'/entry/owner','statePointer':'/entry/phase'}},'cases':cases,'policyAcceptanceRefs':['owned archive control policy fixed before observations']}
            for case in cases:
                case['requestTemplate']={**case['request'],'path':'/documents/{key}'};case['idLocations']=[{'location':'path','name':'key'}]
            save(out,'bola-workload.json',w)
            cli('plan',*common,'--track','bola-ownership','--selection',out/'selection.json','--authority',out/'authority.json','--workload',out/'bola-workload.json','--run-id',name,'--output',out/'bola-plan.json')
            extra=['--interrupt-after','1'] if kind=='interrupted' else []
            code=main(list(map(str,['run','--plan',out/'bola-plan.json','--selection',out/'selection.json','--output',out/'direct-run','--actors',out/'setup/actors.json',*extra])))
            save(out,'CLI_RESULT.json',{'returnCode':code,'kind':kind,'source':'owned-control','notProductRuntime':True,'fixtureSetupDirectCount':direct.count})
            return
        w={'operationIds':['identity','list'],'permissions':['read','active'],'requests':[{'method':'GET','path':'/principal'},{'method':'GET','path':'/documents'}],
          'execution':{'crawl':'/principal','seeds':[{'method':'GET','path':'/principal','expected':[200]},{'method':'GET','path':'/documents?index=0&limit=2','expected':[200]}],
                       'attacks':[{'method':'GET','path':'/documents?index=0&limit=2'}]}}
        save(out,'auth-workload.json',w)
        cli('plan',*common,'--track','be-authenticated','--selection',out/'selection.json','--authority',out/'authority.json','--workload',out/'auth-workload.json','--run-id',name,'--output',out/'auth-plan.json')
        extra=['--interrupt-after','0'] if kind=='interrupted' else []
        # Common run returns nonzero for an interrupted proof; retain its actual status.
        code=main(list(map(str,['run','--plan',out/'auth-plan.json','--selection',out/'selection.json','--output',out/'native',
          '--actors',out/'native-actor.json','--jar',root/'mcp-zap-server/build/libs/mcp-zap-server-0.16.0.jar','--jar-pin',Path(output).resolve().parent.parent/'NATIVE_JAR_PIN.json',*extra])))
        save(out,'CLI_RESULT.json',{'returnCode':code,'kind':kind,'source':'owned-control','notProductRuntime':True})
    finally:
        results=[]
        for typ,resource in reversed(created):
            if typ=='container':
                if docker(['inspect','--format','{{index .Config.Labels "zpa.control"}}',resource]).strip()!=name:raise ValueError('control cleanup owner mismatch')
                docker(['rm','-f',resource])
            else:
                if docker(['network','inspect','--format','{{index .Labels "zpa.control"}}',resource]).strip()!=name:raise ValueError('control network owner mismatch')
                docker(['network','rm',resource])
            results.append({'kind':typ,'resource':resource,'removed':True})
        save(out,'CONTROL_CLEANUP.json',results)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--output',required=True,type=Path);p.add_argument('--kind',choices=['fresh','interrupted'],default='fresh');p.add_argument('--track',choices=['be-anonymous','be-authenticated','bola-ownership'],default='be-authenticated');a=p.parse_args();run(a.output,a.kind,a.track)
