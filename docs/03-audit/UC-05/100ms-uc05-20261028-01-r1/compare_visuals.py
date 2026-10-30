from pathlib import Path
from PIL import Image
import numpy as np,json,sys
A=Path(__file__).parent;D=Path('resource/figma-design-dataset/2026-10-28-100ms-uc05-001');m=json.loads((D/'manifest.json').read_text());final='--final' in sys.argv;rows=json.loads((A/('ui-runtime-structure-final.json' if final else 'ui-runtime-structure.json')).read_text())
# Standard luminance SSIM: separable 11x11 Gaussian window, sigma1.5; constants for 0..255.
w=np.exp(-(np.arange(11)-5)**2/(2*1.5**2));w/=w.sum()
def blur(a):
 p=np.pad(a,((0,0),(5,5)),mode='reflect');v=sum(w[i]*p[:,i:i+a.shape[1]] for i in range(11));p=np.pad(v,((5,5),(0,0)),mode='reflect');return sum(w[i]*p[i:i+a.shape[0],:] for i in range(11))
def ssim(a,b):
 a=np.asarray(a.convert('L'),dtype=np.float64);b=np.asarray(b.convert('L'),dtype=np.float64);u=blur(a);v=blur(b);va=blur(a*a)-u*u;vb=blur(b*b)-v*v;cov=blur(a*b)-u*v;z=((2*u*v+6.5025)*(2*cov+58.5225))/((u*u+v*v+6.5025)*(va+vb+58.5225));return float(z[5:-5,5:-5].mean())
results=[]
for r in rows:
 n=m['nodes'][r['node_id']];p=D/n['snapshot_dir'];reference=Image.open(p/'export.png').convert('RGB');actual=Image.open(A/r['screenshot']).convert('RGB');assert actual.size==reference.size,(r['node_id'],actual.size,reference.size);score=ssim(actual,reference);results.append({'node_id':r['node_id'],'screenshot':str(A/r['screenshot']),'reference':str(p/'export.png'),'ssim':round(score,6),'target':0.90,'passed':score>=.90,'missing_nodes':r['missing_nodes']})
out={'method':'Luminance structural similarity (SSIM), Gaussian11x11 sigma1.5, crop5px boundary; natural reference PNG versus browser JPEG; no alignment/geometry changes.','frames':results,'all_passed':all(r['passed'] for r in results),'minimum_ssim':min(r['ssim'] for r in results),'mean_ssim':sum(r['ssim'] for r in results)/len(results),'source_revision':json.loads(Path('docs/05-experiments/UC-05/100ms-uc05-20261028-01-r1.json').read_text())['security']['source_revision']};(A/('ui-perceptual-final.json' if final else 'ui-perceptual-comparison.json')).write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({'all_passed':out['all_passed'],'minimum_ssim':out['minimum_ssim'],'failed':[(r['node_id'],r['ssim']) for r in results if not r['passed']]}))
