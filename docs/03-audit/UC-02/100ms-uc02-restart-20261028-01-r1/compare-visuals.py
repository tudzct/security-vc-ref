"""Compute standard local-window luminance SSIM for retained runtime/reference images."""
import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageOps,ImageDraw
root=Path(__file__).parent
rows=json.loads((root/'visual-capture-index.json').read_text())
def mean7(x):
 p=np.pad(x,((3,3),(3,3)),mode='reflect')
 integral=np.pad(p,((1,0),(1,0))).cumsum(0).cumsum(1)
 return (integral[7:,7:]-integral[:-7,7:]-integral[7:,:-7]+integral[:-7,:-7])/49

def ssim(a,b):
 a=np.asarray(a.convert('L'),dtype=np.float64);b=np.asarray(b.convert('L'),dtype=np.float64)
 ma,mb=mean7(a),mean7(b);va=(mean7(a*a)-ma*ma)*49/48;vb=(mean7(b*b)-mb*mb)*49/48;cov=(mean7(a*b)-ma*mb)*49/48
 score=((2*ma*mb+6.5025)*(2*cov+58.5225))/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225))
 return float(score[3:-3,3:-3].mean())
results=[]
for row in rows:
 reference=str(Path(row['reference']).with_name('export.png')); ref=Image.open(reference).convert('RGB');current=Image.open(row['screenshot']).convert('RGB')
 same=ref.size==current.size
 score=ssim(ref,current) if same else None
 results.append({'node_id':row['nodeId'],'frame_name':row['metadata']['frame_name'],'reference':reference,'runtime':row['screenshot'],'reference_size':list(ref.size),'runtime_size':list(current.size),'ssim':score,'threshold':.90,'passes':same and score>=.90,'rendered_node_anchors':len(set(row['nodeIds']))})
out={'method':'Luminance SSIM, 7x7 uniform window, sample covariance, data_range 255, C1=(.01*255)^2 and C2=(.03*255)^2, cropped 3px boundary; no resizing or masking','rows':results,'passed':sum(r['passes'] for r in results),'total':len(results),'mean_ssim':float(np.mean([r['ssim'] for r in results if r['ssim'] is not None]))}
(root/'visual-comparison.json').write_text(json.dumps(out,indent=2)+'\n')
failed=[r for r in results if not r['passes']];print(json.dumps({'passed':out['passed'],'total':len(results),'mean':out['mean_ssim'],'failed':[{'node':r['node_id'],'ssim':r['ssim'],'sizes':[r['reference_size'],r['runtime_size']]} for r in failed]},indent=2))
sheet=Image.new('RGB',(1200,((len(results)+5)//6)*210),'#333333');draw=ImageDraw.Draw(sheet)
for i,r in enumerate(results):
 thumb=ImageOps.contain(Image.open(r['runtime']).convert('RGB'),(190,175));x=(i%6)*200;y=(i//6)*210;sheet.paste(thumb,(x+(190-thumb.width)//2,y));draw.text((x,y+178),r['node_id']+' '+str(round(r['ssim'],3)) if r['ssim'] is not None else 'size mismatch',fill='white')
sheet.save(root/'runtime-contact.png')
