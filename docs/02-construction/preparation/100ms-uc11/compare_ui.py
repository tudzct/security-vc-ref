"""Deterministic local 11x11-window RGB SSIM at native pixel dimensions."""
import json,sys
from pathlib import Path
import numpy as np
from PIL import Image
I=Path('docs/02-construction/implementation/UC-11');plans=json.loads((I/'ui-capture-plan.json').read_text());out=Path('docs/03-audit/UC-11');rows=[]
def mean11(a):
 a=np.pad(a,((5,5),(5,5),(0,0)),mode='reflect');s=np.pad(a,((1,0),(1,0),(0,0))).cumsum(0).cumsum(1);return (s[11:,11:]-s[:-11,11:]-s[11:,:-11]+s[:-11,:-11])/121
selected=set(sys.argv[1:])
old=json.loads((out/'ui-comparison.json').read_text())['results'] if selected else []
for p in plans:
 if selected and p['node_id'] not in selected:continue
 target=out/'screenshots'/(p['node_id'].replace(':','-')+'.png');a=np.array(Image.open(p['reference']).convert('RGB'),dtype=float);b=np.array(Image.open(target).convert('RGB'),dtype=float)
 if a.shape!=b.shape:rows.append({'node_id':p['node_id'],'status':'dimension_mismatch','reference_shape':list(a.shape),'actual_shape':list(b.shape)});continue
 ma,mb=mean11(a),mean11(b);va=mean11(a*a)-ma*ma;vb=mean11(b*b)-mb*mb;cov=mean11(a*b)-ma*mb;c1=(.01*255)**2;c2=(.03*255)**2;v=((2*ma*mb+c1)*(2*cov+c2))/((ma*ma+mb*mb+c1)*(va+vb+c2));score=float(v[5:-5,5:-5].mean()) if min(a.shape[:2])>10 else float(v.mean());rows.append({'node_id':p['node_id'],'status':'pass' if score>=.90 else 'below_threshold','ssim':round(score,6),'mean_absolute_error':round(float(np.abs(a-b).mean()),5),'reference':p['reference'],'screenshot':str(target),'width':a.shape[1],'height':a.shape[0]})
rows=[x for x in old if x['node_id'] not in selected]+rows
r={'artifact_type':'ui-perceptual-comparison','uc_id':'UC-11','method':'RGB SSIM with 11x11 uniform window, K1=.01 K2=.03 data_range255, native pixels; no resize/mask/alignment','threshold':.90,'captured_snapshots':len(rows),'passing':sum(x['status']=='pass' for x in rows),'results':rows,'status':'pass' if all(x['status']=='pass' for x in rows) else 'repair_required'};(out/'ui-comparison.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({'status':r['status'],'passing':r['passing'],'total':len(rows),'lowest':sorted(rows,key=lambda x:x.get('ssim',-1))[:6]}))
