"""Ingest official captures without retaining temporary Figma URLs."""
import base64, concurrent.futures, hashlib, json, re, subprocess, xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
P=Path('docs/02-construction/preparation/100ms-uc14')
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc14-001')
(D/'assets').mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
state=json.loads((D/'capture-state.json').read_text()) if (D/'capture-state.json').exists() else {'nodes':{},'errors':[]}
attrs={}
for f in (D/'discovery').glob('*.xml'):
 for e in ET.parse(f).getroot().iter():
  if 'id' in e.attrib:attrs[e.attrib['id']]=dict(e.attrib,type=e.tag)
captures={};urls=set()
pattern=r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+'
for f in P.glob('incoming-*-context.json'):
 nid=f.name.removeprefix('incoming-').removesuffix('-context.json').replace('-',':')
 af=P/('incoming-'+nid.replace(':','-')+'-assets.json')
 if not af.exists():continue
 c=json.loads(f.read_text());r=json.loads(af.read_text())
 if c.get('isError') or r.get('isError'):
  state['errors'].append({'node_id':nid,'context':c if c.get('isError') else None,'assets':r if r.get('isError') else None});continue
 a=json.loads(r['content'][0]['text']);text='\n\n'.join(x['text'] for x in c['content'] if x['type']=='text')
 own=set(re.findall(pattern,text));own.update(x['url'] for x in [a['export']]+a['rawImages']+a['svgAssets']);urls.update(own)
 captures[nid]=(c,a,text,own,f,af)
def download(url):
 r=subprocess.run(['curl','-f','-L','--max-time','90','--silent','--show-error',url],capture_output=True)
 b=r.stdout
 if r.returncode or not b:return url,{'error':'Asset download failed','exit_code':r.returncode,'bytes':len(b),'detail':r.stderr.decode(errors='replace')[:200]}
 if b.startswith(b'\x89PNG'):ext='png'
 elif b.startswith(b'\xff\xd8'):ext='jpeg'
 elif b'<svg' in b[:300]:ext='svg'
 elif b.startswith(b'RIFF') and b'WEBP' in b[:16]:ext='webp'
 else:return url,{'error':'Unexpected media','bytes':len(b)}
 h=sha(b);p='assets/'+h+'.'+ext;(D/p).write_bytes(b)
 return url,{'source_identifier':'figma-asset:'+url.rsplit('/',1)[1],'local_path':p,'sha256':h,'bytes':len(b),'mime_type':'image/svg+xml' if ext=='svg' else 'image/'+ext}
with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:assets=dict(pool.map(download,urls))
for nid,(c,a,text,own,f,af) in captures.items():
 q=D/'nodes'/nid.replace(':','-');q.mkdir(parents=True,exist_ok=True)
 missing=[]
 for u in sorted(own,key=len,reverse=True):
  if 'error' in assets[u]:missing.append({'source_identifier_sha256':sha(u.encode()),**assets[u]});text=text.replace(u,'<unavailable-asset-sha256:'+sha(u.encode())+'>')
  else:text=text.replace(u,'../../'+assets[u]['local_path'])
 (q/'design-context.md').write_text(text+'\n')
 images=[x for x in c['content'] if x['type']=='image']
 if images:(q/'screenshot.png').write_bytes(base64.b64decode(images[0]['data']))
 export=assets[a['export']['url']]
 if 'error' not in export:(q/'export.png').write_bytes((D/export['local_path']).read_bytes())
 write(q/'asset-map.json',[assets[u] for u in sorted(own) if 'error' not in assets[u]])
 write(q/'asset-export.json',{'rawImagesTruncated':a['rawImagesTruncated'],'svgAssetsTruncated':a['svgAssetsTruncated'],'raw_images':[assets[r['url']] for r in a['rawImages']],'svg_assets':[assets[r['url']] for r in a['svgAssets']],'export':export})
 at=attrs[nid];n={'file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','frame_name':at['name'],'type':at['type'],'width':float(at['width']),'height':float(at['height']),'snapshot_dir':str(q.relative_to(D)),'status':'partial-content' if missing or a['svgAssetsTruncated'] or a['rawImagesTruncated'] else 'complete','context_captured':True,'screenshot_captured':bool(images),'context_sparse':any('sparse' in x.get('text','').lower() for x in c['content'][1:] if x['type']=='text'),'captured_at':datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat(),'client_frameworks':'react','client_languages':'typescript,css','code_connect':'default-enabled','capture_schema_version':'1.0','raw_images_truncated':a['rawImagesTruncated'],'svg_assets_truncated':a['svgAssetsTruncated'],'asset_capture_complete':not (missing or a['svgAssetsTruncated'] or a['rawImagesTruncated']),'export_file':'export.png','export_captured':'error' not in export,'missing_assets':missing}
 state['nodes'][nid]=n;write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid));f.unlink();af.unlink()
write(D/'capture-state.json',state)
print(json.dumps({'ingested':len(captures),'total_contexts':len(state['nodes']),'complete_without_native':sum(n['status']=='complete' for n in state['nodes'].values()),'failed_assets':sum('error' in a for a in assets.values()),'errors':state['errors']}))
