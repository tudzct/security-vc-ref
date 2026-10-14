"""Read-only full-viewport RGB SSIM; uniform 11x11 windows, population covariance."""
from pathlib import Path
from PIL import Image
import numpy as np
import argparse,json

def mean_window(a):
 p=np.pad(a,((5,5),(5,5),(0,0)),mode='reflect')
 integral=np.pad(p,((1,0),(1,0),(0,0))).cumsum(axis=0).cumsum(axis=1)
 return (integral[11:,11:]-integral[:-11,11:]-integral[11:,:-11]+integral[:-11,:-11])/121

def compare(reference,candidate):
 a=np.array(Image.open(reference).convert('RGB'),dtype=np.float64)
 b=np.array(Image.open(candidate).convert('RGB'),dtype=np.float64)
 if a.shape!=b.shape:raise ValueError('Viewport dimensions must match; no scaling permitted')
 ma=mean_window(a);mb=mean_window(b)
 va=mean_window(a*a)-ma*ma;vb=mean_window(b*b)-mb*mb;cov=mean_window(a*b)-ma*mb
 score=((2*ma*mb+6.5025)*(2*cov+58.5225))/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225))
 return {'method':'RGB SSIM, uniform 11x11 windows, population covariance, C1=(0.01*255)^2, C2=(0.03*255)^2; mean over all viewport pixels/channels, no masking or alignment','reference':str(reference),'candidate':str(candidate),'viewport':{'width':a.shape[1],'height':a.shape[0]},'score':round(float(score.mean()),6),'threshold':0.90,'passed':bool(score.mean()>=.90),'limitations':'Browser JPEG rasterization/color differences and recreated SVG icon paths remain part of the unmasked comparison.'}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('candidate',type=Path);p.add_argument('--output',type=Path);args=p.parse_args()
 r=compare(Path('resource/figma-design-dataset/2026-08-14-001/nodes/66-5474/screenshot.png'),args.candidate)
 if args.output:args.output.write_text(json.dumps(r,indent=2)+'\n')
 print(json.dumps(r,indent=2))
