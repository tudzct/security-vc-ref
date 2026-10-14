"""Read-only reference comparison; no application mutation or functional cases."""
from pathlib import Path
import json,re,numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[3]
snap=root/'resource/figma-design-dataset/2026-10-11-001/nodes/66-5320'
p=Path(__file__).parent
x=np.asarray(Image.open(p/'account-list.png').convert('RGB'),dtype=float)
y=np.asarray(Image.open(snap/'screenshot.png').convert('RGB'),dtype=float)
def box(v):
 z=np.pad(v,((5,5),(5,5),(0,0)),mode='reflect')
 z=np.pad(z,((1,0),(1,0),(0,0))).cumsum(0).cumsum(1)
 return (z[11:,11:]-z[:-11,11:]-z[11:,:-11]+z[:-11,:-11])/121
mx=box(x);my=box(y);vx=box(x*x)-mx*mx;vy=box(y*y)-my*my;xy=box(x*y)-mx*my
ssim=float((((2*mx*my+6.5025)*(2*xy+58.5225))/((mx*mx+my*my+6.5025)*(vx+vy+58.5225))).mean())
ref=set(re.findall('data-node-id="([^"]+)"',(snap/'design-context.md').read_text().split('SUPER CRITICAL:')[0]))
rendered=set(json.loads((p/'rendered-node-ids.json').read_text()))
print(json.dumps({'perceptual_similarity':ssim,'threshold_pass':ssim>=.9,'reference_node_count':len(ref),'rendered_reference_nodes':len(ref&rendered),'structural_coverage_percent':100*len(ref&rendered)/len(ref),'missing_node_ids':sorted(ref-rendered)}))
