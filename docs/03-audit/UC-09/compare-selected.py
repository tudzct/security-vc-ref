from pathlib import Path
import importlib.util,json,sys
from PIL import Image
spec=importlib.util.spec_from_file_location('compare',Path(__file__).with_name('compare-visuals.py'));module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
ids=json.loads(Path(sys.argv[1]).read_text());root=Path('resource/figma-design-dataset/2026-10-29-100ms-uc09-001');m=json.loads((root/'manifest.json').read_text());rows=[]
for i in ids:
 n=m['nodes'][i];ref=root/n['snapshot_dir']/'screenshot.png';actual=Path('docs/03-audit/UC-09/visual')/(i.replace(':','-')+'.png');a=Image.open(actual).convert('RGB');r=Image.open(ref).convert('RGB');s=module.ssim(r,a.resize(r.size,Image.Resampling.LANCZOS));rows.append({'node_id':i,'ssim':s,'passed':s>=.9,'reference':str(ref),'actual':str(actual)})
out={'artifact_type':'selected-frame-comparison','threshold':.9,'frames':rows,'method':'Same fixed full-frame 7x7 RGB SSIM as full comparison; no masking or alignment'};Path(sys.argv[2]).write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({'count':len(rows),'failed':[(r['node_id'],round(r['ssim'],4)) for r in rows if not r['passed']]}))
