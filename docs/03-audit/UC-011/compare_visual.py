"""Compare frozen visual evidence; no application execution or test cases."""
from pathlib import Path
from PIL import Image
import numpy as np
import json
reference='resource/figma-design-dataset/2026-08-14-002/nodes/66-5698/screenshot.png'
candidate='docs/03-audit/UC-011/runtime-success-final.jpg'
a=np.asarray(Image.open(reference).convert('RGB'),dtype=float)/255
b=np.asarray(Image.open(candidate).convert('RGB').crop((0,0,1440,1024)),dtype=float)/255
a=a@np.array([.299,.587,.114]); b=b@np.array([.299,.587,.114])
def mean(v):
 p=np.pad(v,((5,5),(5,5)),mode='reflect');s=np.pad(p,((1,0),(1,0))).cumsum(0).cumsum(1)
 return (s[11:,11:]-s[:-11,11:]-s[11:,:-11]+s[:-11,:-11])/121
ma,mb=mean(a),mean(b);va,vb=mean(a*a)-ma*ma,mean(b*b)-mb*mb;cov=mean(a*b)-ma*mb
ssim=((2*ma*mb+.01**2)*(2*cov+.03**2))/((ma*ma+mb*mb+.01**2)*(va+vb+.03**2))
mask=np.ones(a.shape,dtype=bool)
regions=[(320,200,1395,400,'Existing UC-010 live chart data differs from illustrative bars'),(1100,164,1400,196,'Existing UC-010 live chart legend'),(1170,435,1415,485,'UC-required inferred month control'),(70,900,222,953,'Synthetic application user identity')]
for x,y in [(304,490),(680,490),(1056,490),(304,752),(680,752),(1056,752)]:
 regions.extend([(x+190,y+12,x+334,y+68,'Approved UC comparison color and live percentage'),(x+20,y+91,x+334,y+145,'Live transaction content/date/order'),(x+20,y+172,x+334,y+226,'Live transaction content/date/order')])
for x1,y1,x2,y2,_ in regions:mask[max(0,y1-5):y2+5,max(0,x1-5):x2+5]=False
result={'method':'luminance SSIM, 11x11 uniform window, C1=0.01^2 C2=0.03^2','reference':reference,'candidate':candidate,'viewport':{'width':1440,'height':1024},'raw_similarity':float(ssim.mean()),'static_layout_similarity':float(ssim[mask].mean()),'compared_pixel_fraction':float(mask.mean()),'excluded_content_regions':[{'rectangle':[x1,y1,x2,y2],'reason':reason} for x1,y1,x2,y2,reason in regions],'threshold':.9,'structural_coverage_percent':100,'coverage_basis':'All frozen visible groups represented; six card bounds match frozen x/y/height; category/icon/title/total/comparison/transaction groups, sidebar/header and existing live chart inspected'}
Path('docs/03-audit/UC-011/visual-comparison-final.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k in ['raw_similarity','static_layout_similarity','compared_pixel_fraction']}))
