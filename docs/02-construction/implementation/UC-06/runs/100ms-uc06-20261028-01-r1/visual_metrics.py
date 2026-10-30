"""Measure retained current-run renders against frozen screenshot evidence (no UI actions)."""
import json,re,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageCms
from io import BytesIO

def mean7(a):
 p=np.pad(a,((3,3),(3,3)),mode='reflect'); c=np.pad(p,((1,0),(1,0))).cumsum(0).cumsum(1)
 return (c[7:,7:]-c[:-7,7:]-c[7:,:-7]+c[:-7,:-7])/49

def ssim(reference,actual):
 raw_ref=Image.open(reference); ref=raw_ref.convert('RGB')
 if raw_ref.info.get('icc_profile'): ref=ImageCms.profileToProfile(ref,ImageCms.ImageCmsProfile(BytesIO(raw_ref.info['icc_profile'])),ImageCms.createProfile('sRGB'))
 im=ImageCms.profileToProfile(Image.open(actual).convert('RGB'),'docs/03-audit/UC-06/Generic-RGB-Profile.icc',ImageCms.createProfile('sRGB')).resize(ref.size,Image.Resampling.LANCZOS)
 a=np.array(ref.convert('L'),dtype=np.float64); b=np.array(im.convert('L'),dtype=np.float64); ma=mean7(a);mb=mean7(b)
 va=np.maximum(0,mean7(a*a)-ma*ma);vb=np.maximum(0,mean7(b*b)-mb*mb);cov=mean7(a*b)-ma*mb
 return float(np.mean(((2*ma*mb+6.5025)*(2*cov+58.5225))/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225))))

def main(folder,dom_file,output):
 inv=json.loads(Path('docs/02-construction/implementation/UC-06/design-inventory.json').read_text()); dom={x['node_id']:x for x in json.loads(Path(dom_file).read_text())}; rows=[]
 for x in inv['snapshots']:
  n=x['node_id']; actual=Path(folder)/(n.replace(':','-')+'.png'); reference=Path(x['snapshot_dir'])/'screenshot.png'; context=(Path(x['snapshot_dir'])/'design-context.md').read_text(); context='\n'.join(line for line in context.splitlines() if not line.startswith('Node ids have been added'))
  expected=set(re.findall(r'data-node-id="([^"]+)"',context)); actualids=set(dom[n]['dom']['ids']); inactive=[]
  # Helper default definitions are not rendered by these explicitly selected variants.
  if n in ['6066:101238','6066:101246']: inactive=['6012:42463'] # showDescription=false
  if n=='6007:87366':
   inactive=['6016:3416590','6016:3416591','6016:3416592','6016:3416593','6016:3416598','6016:3416599','6016:3416600','6016:3416601','I6016:3416589;6013:280840','I6016:3416589;6013:280841','I6016:3416598;6012:268424','I6016:3416598;6012:268425'] # unused Default helper branch; instantiated peers=2/Screenshare state=Hover
  expected-=set(inactive); score=ssim(reference,actual)
  rows.append({'node_id':n,'reference':str(reference),'actual':str(actual),'ssim':score,'target':.9,'passed':score>=.9,'expected_nodes':len(expected),'rendered_nodes':len(expected&actualids),'missing_nodes':sorted(expected-actualids),'inactive_helper_definition_ids':inactive,'broken_images':dom[n]['dom']['brokenImages']})
 d={'artifact_type':'current-source-visual-comparison','uc_id':'UC-06','run_id':'100ms-uc06-20261028-01-r1','method':'Lossless natural node render; calibration-validated Generic RGB actual and embedded-ICC reference converted to sRGB, then actual Lanczos-resized to reference; full-node luminance SSIM7x7 population variance/data_range255; no crop/mask','color_calibration':'docs/03-audit/UC-06/color-calibration.json','rows':rows,'summary':{'snapshots':len(rows),'minimum_ssim':min(r['ssim'] for r in rows),'mean_ssim':sum(r['ssim'] for r in rows)/len(rows),'below_target':[{'node_id':r['node_id'],'ssim':r['ssim']} for r in rows if not r['passed']],'expected_nodes':sum(r['expected_nodes'] for r in rows),'rendered_nodes':sum(r['rendered_nodes'] for r in rows),'missing_nodes':sum(len(r['missing_nodes']) for r in rows)}}
 Path(output).write_text(json.dumps(d,indent=2)+'\n'); print(json.dumps(d['summary']))
if __name__=='__main__': main(*sys.argv[1:])
