from pathlib import Path
from PIL import Image
import numpy as np
import json
reference='resource/figma-design-dataset/2026-10-11-002/nodes/66-5609/screenshot.png'
actual='docs/03-audit/UC-012/design-comparison.png'
x=np.asarray(Image.open(reference).convert('RGB'),dtype=np.float64)
y=np.asarray(Image.open(actual).convert('RGB'),dtype=np.float64)
def mean7(a):
    padded=np.pad(a,((3,3),(3,3),(0,0)),mode='reflect')
    integral=np.pad(padded,((1,0),(1,0),(0,0))).cumsum(0).cumsum(1)
    return (integral[7:,7:]-integral[:-7,7:]-integral[7:,:-7]+integral[:-7,:-7])/49
mx,my=mean7(x),mean7(y)
vx=(mean7(x*x)-mx*mx)*49/48
vy=(mean7(y*y)-my*my)*49/48
cov=(mean7(x*y)-mx*my)*49/48
c1,c2=(0.01*255)**2,(0.03*255)**2
ssim=((2*mx*my+c1)*(2*cov+c2))/((mx*mx+my*my+c1)*(vx+vy+c2))
score=float(ssim[3:-3,3:-3].mean())
d={'method':'RGB SSIM, uniform 7x7 window, sample covariance, K1=0.01/K2=0.03, range=255, 3-pixel border excluded','implementation':'docs/03-audit/UC-012/compare-ui.py','viewport':[1440,1024],'reference':reference,'actual':actual,'score':score,'target':0.90,'passed':score>=0.90,'limitations':['Chrome font/antialiasing and icon differences; required Pay Now controls absent in reference are included.','Deterministic visual fixture aligns only bill payload dates; live API evidence captured separately.']}
Path('docs/03-audit/UC-012/ui-comparison.json').write_text(json.dumps(d,indent=2)+'\n')
print(json.dumps(d))
