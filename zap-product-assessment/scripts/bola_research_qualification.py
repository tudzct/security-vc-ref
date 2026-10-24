#!/usr/bin/env python3
"""Independent owned HTTP qualification. Never connects to a product deployment.

Imports the test adapter and independent cargo server. Request pacing sleeps are
mocked for this fault corpus only; product execution retains its real 2rps bound.
"""
import argparse
import json
from pathlib import Path
import sys
sys.path[:0]=[str(Path(__file__).resolve().parents[1]/'src'),str(Path(__file__).resolve().parents[1]/'tests')]
from test_bola_research import captured_run
from zap_assessment import bola_research as br


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',required=True)
    args=parser.parse_args();root=Path(args.output);root.mkdir(parents=True,mode=0o700,exist_ok=False)
    cases=[('secure',None,'pass'),('vulnerable',None,'fail'),('leak403',None,'fail'),('leak404',None,'fail'),
           ('denied-sideeffect',None,'fail'),('lost-ack',None,'fail'),('expire-mid',None,'inconclusive'),
           ('missing',None,'inconclusive'),('secure',2,'inconclusive')]
    results=[]
    for mode,stop,expected in cases:
        name=mode if stop is None else 'interrupted'
        result=captured_run(root/name,mode,stop);independent=br.load(root/name,'INDEPENDENT_SERVER.json')
        rows=br.load(root/name,'RESULTS.json');plan=br.load(root/name,'PLAN.json')
        # Server-side assertions are independent of the production verdict.
        targets={str(r['wireId']) for r in plan['resources']}
        negative_attempts={k:v for k,v in independent['attempts'].items() if k in targets}
        if mode in ('secure','leak403','leak404','missing') and negative_attempts:raise AssertionError('secure server mutated by a negative request')
        if mode in ('vulnerable','denied-sideeffect','lost-ack') and not negative_attempts:raise AssertionError('vulnerable server mutation absent')
        if mode=='lost-ack':
            for case in plan['cases']:
                req=case['request']
                if req['method']=='GET':continue
                matches=[a for a in independent['arrivals'] if a['actor']==case['actorRef'] and a['method']==req['method'] and a['path']==req['path'] and a['body']==req['body']]
                if len(matches)>1:raise AssertionError('same actor/method/path/body mutation replayed')
        if result['securityVerdict']!=expected:raise AssertionError(name+' unexpected verdict')
        results.append({'mode':name,'expected':expected,'observed':result,'verification':br.verify(root/name),
            'serverArrivals':len(independent['arrivals']),'negativeMutationCounts':negative_attempts,
            'cases':len(rows),'bundle':str((root/name).resolve())})
        print(name+': '+result['securityVerdict'],flush=True)
    br.save(root,'QUALIFICATION.json',{'source':'owned independent HTTP cargo fixture; not product coverage','requestPacingWaitMocked':True,'results':results})
    return 0

if __name__=='__main__':raise SystemExit(main())
