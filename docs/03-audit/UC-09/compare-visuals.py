"""Windowed RGB SSIM using a 7x7 uniform window and sample covariance; no pixel alignment or masking."""
from pathlib import Path
from PIL import Image
import numpy as np,json
ROOT=Path(__file__).resolve().parents[3]
def average(a,n=7):
 p=np.pad(a,((n//2,n//2),(n//2,n//2),(0,0)),mode='reflect');i=np.pad(p,((1,0),(1,0),(0,0))).cumsum(0).cumsum(1);return(i[n:,n:]-i[:-n,n:]-i[n:,:-n]+i[:-n,:-n])/(n*n)
def ssim(a,b):
 x=np.asarray(a,dtype=np.float64);y=np.asarray(b,dtype=np.float64);ux=average(x);uy=average(y);vx=(average(x*x)-ux*ux)*49/48;vy=(average(y*y)-uy*uy)*49/48;cov=(average(x*y)-ux*uy)*49/48;score=((2*ux*uy+6.5025)*(2*cov+58.5225))/((ux*ux+uy*uy+6.5025)*(vx+vy+58.5225));return float(score[3:-3,3:-3].mean())if min(x.shape[:2])>=7 else float(1-np.abs(x-y).mean()/255)
def main():
 manifest_path=ROOT/'resource/figma-design-dataset/2026-10-29-100ms-uc09-001/manifest.json';m=json.loads(manifest_path.read_text());inv={'snapshots':[{'node_id':nid,'actual':'docs/03-audit/UC-09/visual/'+nid.replace(':','-')+'.png','reference':str((manifest_path.parent/m['nodes'][nid]['snapshot_dir']/'screenshot.png').resolve())} for nid in m['use_cases']['UC-09']['node_ids']]};out=[]
 for node in inv['snapshots']:
  actual=ROOT/node['actual']
  if not actual.is_file():continue
  ref=Image.open(ROOT/node['reference']).convert('RGB');image=Image.open(actual).convert('RGB');score=ssim(ref,image.resize(ref.size,Image.Resampling.LANCZOS));out.append({'node_id':node['node_id'],'ssim':score,'reference':node['reference'],'actual':str(actual.relative_to(ROOT)),'reference_dimensions':ref.size,'actual_dimensions':image.size,'passed':score>=.9})
 result={'artifact_type':'visual-comparison','method':'7x7 uniform-window RGB SSIM, sample covariance, C1=(0.01*255)^2 C2=(0.03*255)^2; resize full natural-viewport render to frozen screenshot dimensions with Lanczos only; no registration/masks/reference edits','threshold':.9,'captured_frames':len(out),'required_frames':len(inv['snapshots']),'minimum':min([x['ssim']for x in out],default=None),'mean':sum(x['ssim']for x in out)/len(out)if out else None,'failed':[x['node_id']for x in out if not x['passed']],'frames':out};(ROOT/'docs/03-audit/UC-09/visual-comparison.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items()if k not in ['frames','method']}))
if __name__=='__main__':main()
